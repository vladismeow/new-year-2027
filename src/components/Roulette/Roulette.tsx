import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { isSpecialCategory, rarities, roulette, timings } from '@/config';
import type { CaseItem } from '@/config/types';
import { resolveAsset } from '@/engine/assets';
import { audio } from '@/engine/audio/AudioManager';
import { stepOf, targetUnits, translateForUnits, unitsForTranslate, type StripMetrics } from '@/engine/roulette/geometry';
import { runSpin } from '@/engine/roulette/spin';
import { containedRect } from '@/engine/layout';
import s from './Roulette.module.scss';

interface RouletteProps {
  items: CaseItem[];
  winIndex: number;
  /** The spin starts when this becomes true; it runs once per mount. */
  start: boolean;
  /** Called after the stop and the dimming pause, with the on-screen box of the prize image. */
  onLanded: (prizeRect: DOMRect) => void;
}

const glowOf = (item: CaseItem) => item.glowColor ?? rarities[item.rarity].color;

const RouletteCard = memo(function RouletteCard({ item, winner }: { item: CaseItem; winner: boolean }) {
  const special = isSpecialCategory(item.category);
  const style = {
    '--rarity': rarities[item.rarity].color,
    '--glow': glowOf(item),
  } as CSSProperties;

  return (
    <div className={`${s.card} ${special ? s.special : ''} ${winner ? s.winner : ''}`} style={style}>
      <div className={s.bg} />
      <div className={s.glow} />
      <div className={s.floorShadow} />
      {special && (
        <div className={s.sparks} aria-hidden>
          <i />
          <i />
          <i />
        </div>
      )}
      <div className={s.imageBox}>
        <img className={s.image} src={resolveAsset(item.image)} alt="" draggable={false} decoding="async" />
      </div>
      <div className={s.gloss} />
      {special && <div className={s.iridescent} />}
      <div className={s.focus} />
      <div className={s.text}>
        <span className={s.weapon}>{item.weapon}</span>
        <span className={s.skin}>{item.skin}</span>
      </div>
      <div className={s.bar} />
    </div>
  );
});

/** Stop point inside the prize card, as a fraction of its width from the left edge. */
function randomLanding() {
  const [min, max] = roulette.landingRange;
  return min + Math.random() * (max - min);
}

export function Roulette({ items, winIndex, start, onLanded }: RouletteProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const ambientRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef<StripMetrics>({ itemWidth: 1, gap: 0, viewportWidth: 0 });
  const unitsRef = useRef<number | null>(null);
  const landingRef = useRef(randomLanding());
  const onLandedRef = useRef(onLanded);
  const [landed, setLanded] = useState(false);
  onLandedRef.current = onLanded;

  const ambientColors = useMemo(() => [...new Set(items.map(glowOf))], [items]);

  const apply = (units: number) => {
    unitsRef.current = units;
    const track = trackRef.current;
    if (track) track.style.transform = `translate3d(${translateForUnits(units, metricsRef.current)}px,0,0)`;
  };

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    // Fractional layout sizes: offsetWidth/clientWidth round to whole pixels, and over ~40 cards
    // that error would move the stop point by many pixels. Computed styles also ignore transforms.
    const measure = () => {
      const card = track.firstElementChild as HTMLElement | null;
      metricsRef.current = {
        viewportWidth: parseFloat(getComputedStyle(viewport).width) || viewport.clientWidth,
        itemWidth: (card && parseFloat(getComputedStyle(card).width)) || 1,
        gap: parseFloat(getComputedStyle(track).columnGap) || 0,
      };
      apply(unitsRef.current ?? unitsForTranslate(0, metricsRef.current));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    if (track.firstElementChild) observer.observe(track.firstElementChild);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!start) return;
    const track = trackRef.current;
    const ambient = ambientRef.current;
    if (!track || !ambient) return;

    const cards = Array.from(track.children) as HTMLElement[];
    const focusLayers = cards.map((card) => card.querySelector<HTMLElement>(`.${s.focus}`)!);
    const glowLayers = cards.map((card) => card.querySelector<HTMLElement>(`.${s.glow}`)!);
    const ambientLayers = Array.from(ambient.children) as HTMLElement[];
    const lit = new Set<number>();
    let ambientKey = '';
    let lastUnits = unitsRef.current ?? 0;
    let lastTime = performance.now();
    let speed = Infinity;
    let landingTimer = 0;

    /** Lights up the card under the pointer once the strip is slow enough to read it. */
    const updateFocus = (units: number) => {
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      if (dt > 0) {
        const instant = Math.abs(units - lastUnits) / dt;
        speed = speed === Infinity ? instant : speed + (instant - speed) * Math.min(1, dt * 8);
      }
      lastUnits = units;
      lastTime = now;

      const slow = Math.min(1, Math.max(0, (roulette.focusSpeed - speed) / (roulette.focusSpeed * 0.6)));
      const m = metricsRef.current;
      const half = m.itemWidth / 2 / stepOf(m);
      const near = Math.floor(units);
      const next = new Set<number>();

      if (slow > 0) {
        for (let i = near - 1; i <= near + 1; i++) {
          if (i < 0 || i >= cards.length) continue;
          const closeness = Math.max(0, 1 - Math.abs(units - (i + half)) / 0.75);
          const f = closeness * slow;
          if (f <= 0.01) continue;
          next.add(i);
          focusLayers[i].style.opacity = String(f);
          glowLayers[i].style.opacity = String(0.4 + f * 0.5);
          cards[i].style.transform = `scale(${1 + f * 0.06})`;
        }
      }
      for (const i of lit) {
        if (next.has(i)) continue;
        focusLayers[i].style.opacity = '';
        glowLayers[i].style.opacity = '';
        cards[i].style.transform = '';
      }
      lit.clear();
      next.forEach((i) => lit.add(i));

      const under = items[Math.min(items.length - 1, Math.max(0, near))];
      const strength = Math.round(slow * 10) / 10;
      const key = `${glowOf(under)}:${strength}`;
      if (key !== ambientKey) {
        ambientKey = key;
        const color = glowOf(under);
        ambientLayers.forEach((layer, i) => {
          layer.style.opacity = ambientColors[i] === color ? String(strength) : '0';
        });
      }
    };

    const spin = runSpin({
      durationMs: timings.spin.total,
      windUpMs: timings.spin.windUp,
      windUpUnits: roulette.windUpCards,
      curve: { accelFraction: roulette.accelFraction, decayPower: roulette.decayPower },
      startUnits: unitsRef.current ?? unitsForTranslate(0, metricsRef.current),
      getTargetUnits: () => targetUnits(winIndex, landingRef.current, metricsRef.current),
      onFrame: (units) => {
        apply(units);
        updateFocus(units);
      },
      onCross: () => audio.play('tick', { rate: 0.94 + Math.random() * 0.12 }),
      onComplete: () => {
        audio.play('spinStop');
        // The strip stays exactly where it stopped, focus light included, for the whole pause.
        landingTimer = window.setTimeout(() => {
          // Landed styles must be active before the inline focus is removed, so it transitions instead of jumping.
          rootRef.current?.classList.add(s.landed);
          for (const i of lit) {
            focusLayers[i].style.opacity = '';
            glowLayers[i].style.opacity = '';
            cards[i].style.transform = '';
          }
          lit.clear();
          setLanded(true);
          landingTimer = window.setTimeout(() => {
            const img = cards[winIndex].querySelector('img')!;
            onLandedRef.current(containedRect(img.getBoundingClientRect(), img.naturalWidth, img.naturalHeight));
          }, timings.spin.dimToFlight);
        }, timings.spin.landingPause);
      },
    });

    return () => {
      spin.cancel();
      window.clearTimeout(landingTimer);
    };
  }, [start, winIndex, items, ambientColors]);

  return (
    <div ref={rootRef} className={`${s.roulette} ${landed ? s.landed : ''}`}>
      <div ref={ambientRef} className={s.ambient} aria-hidden>
        {ambientColors.map((color) => (
          <span key={color} style={{ '--ambient': color } as CSSProperties} />
        ))}
      </div>
      <div className={s.frame}>
        <div ref={viewportRef} className={s.viewport}>
          <div ref={trackRef} className={s.track}>
            {items.map((item, i) => (
              <RouletteCard key={i} item={item} winner={i === winIndex} />
            ))}
          </div>
          <div className={s.fadeLeft} aria-hidden />
          <div className={s.fadeRight} aria-hidden />
        </div>
      </div>
      <div className={s.pointer} aria-hidden>
        <span className={s.pointerTop} />
        <span className={s.pointerLine} />
        <span className={s.pointerBottom} />
      </div>
    </div>
  );
}
