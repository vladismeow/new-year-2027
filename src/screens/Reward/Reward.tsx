import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion, type Easing } from 'framer-motion';
import confetti from 'canvas-confetti';
import { links, prize, rarities, texts, timings } from '@/config';
import { resolveAsset } from '@/engine/assets';
import { audio } from '@/engine/audio/AudioManager';
import { containedRect } from '@/engine/layout';
import { GlowButton, GlowLink } from '@/components/GlowButton/GlowButton';
import s from './Reward.module.scss';

interface RewardProps {
  /**
   * `reveal`: first time, plays the full drop sequence.
   * `collected`: returning visit, everything is shown at once with the Steam link.
   */
  mode: 'reveal' | 'collected';
  /** On-screen box of the prize image inside its roulette card. */
  from?: DOMRect | null;
  onClaim?: () => void;
}

interface Flight {
  x: number[];
  y: number[];
  scale: number[];
}

const ease = [0.16, 1, 0.3, 1] as const;
/** Major scale steps for the info line chimes. */
const lineRates = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8];
const pink = rarities[prize.rarity].color;
const particleColors = ['#ffd24d', '#f5c46b', '#fff3d4', pink, '#ff7ae0', '#ff4fb8'];

function burst() {
  const common = { colors: particleColors, disableForReducedMotion: true, zIndex: 20 };
  void confetti({ ...common, particleCount: 80, spread: 110, startVelocity: 34, origin: { x: 0.5, y: 0.4 }, scalar: 0.85, ticks: 200, shapes: ['circle'] });
  window.setTimeout(() => {
    void confetti({ ...common, particleCount: 45, angle: 60, spread: 55, startVelocity: 52, origin: { x: 0, y: 0.78 }, ticks: 260 });
    void confetti({ ...common, particleCount: 45, angle: 120, spread: 55, startVelocity: 52, origin: { x: 1, y: 0.78 }, ticks: 260 });
  }, 220);
}

export function Reward({ mode, from, onClaim }: RewardProps) {
  const instant = mode === 'collected';
  const reduceMotion = useReducedMotion();
  const r = timings.reward;
  const t = texts.reward;
  const image = resolveAsset(prize.image);

  const slotRef = useRef<HTMLDivElement>(null);
  const claimed = useRef(false);
  const [glowSize, setGlowSize] = useState(0);
  /** `undefined` until measured: the hero mounts only once its flight is known. */
  const [flight, setFlight] = useState<Flight | null | undefined>(undefined);
  const [floating, setFloating] = useState(instant);
  const [flash, setFlash] = useState(false);
  const [sweep, setSweep] = useState(false);
  const [showAction, setShowAction] = useState(instant);

  // Measure where the prize settles and plan its flight from the roulette card through the screen center.
  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    // Already preloaded and decoded, so its natural size is known synchronously.
    const probe = new Image();
    probe.src = image;

    const measure = (plan: boolean) => {
      const dest = containedRect(slot.getBoundingClientRect(), probe.naturalWidth || 4, probe.naturalHeight || 3);
      setGlowSize(dest.width);
      if (!plan) return;
      if (instant || reduceMotion || !from) {
        setFlight(null);
        return;
      }
      const cx = dest.x + dest.width / 2;
      const cy = dest.y + dest.height / 2;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const big = Math.min(1.25, (vw * 0.92) / dest.width, (vh * 0.5) / dest.height);
      const midX = vw / 2 - cx;
      const midY = vh * 0.44 - cy;
      setFlight({
        x: [from.x + from.width / 2 - cx, midX, midX, 0],
        y: [from.y + from.height / 2 - cy, midY, midY - 6, 0],
        scale: [from.width / dest.width, big, big * 1.02, 1],
      });
    };

    measure(true);
    const observer = new ResizeObserver(() => measure(false));
    observer.observe(slot);
    return () => observer.disconnect();
    // The flight is planned once, on mount; later resizes only update the glow size.
  }, []);

  useEffect(() => {
    if (instant) return;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

    at(r.flashAt, () => {
      setFlash(true);
      audio.play('reveal');
      burst();
    });
    at(r.flashAt + 320, () => setFlash(false));
    at(r.sweepAt, () => setSweep(true));
    at(r.heroFlight, () => setFloating(true));
    lineRates.forEach((rate, i) => at(r.infoStart + i * r.infoStagger, () => audio.play('line', { rate })));
    at(r.congratsAt, () => audio.play('bells'));
    at(r.congratsAt + r.claimDelay, () => setShowAction(true));

    return () => timers.forEach(window.clearTimeout);
  }, [instant, r]);

  const appear = (delayMs: number) =>
    instant
      ? { initial: false as const }
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: delayMs / 1000, duration: 0.6, ease },
        };
  const line = (i: number) => appear(r.infoStart + i * r.infoStagger);

  const handleClaim = () => {
    if (claimed.current) return;
    claimed.current = true;
    audio.play('tap');
    onClaim?.();
  };

  const heroMotion = flight
    ? {
        initial: { x: flight.x[0], y: flight.y[0], scale: flight.scale[0] },
        animate: { x: flight.x, y: flight.y, scale: flight.scale },
        transition: {
          duration: r.heroFlight / 1000,
          times: [0, r.flashAt / r.heroFlight, 0.6, 1],
          ease: ['easeOut', 'linear', [0.65, 0, 0.35, 1]] as Easing[],
        },
      }
    : instant
      ? { initial: false as const }
      : {
          initial: { opacity: 0, scale: 0.8 },
          animate: { opacity: 1, scale: 1 },
          transition: { duration: 0.8, delay: r.flashAt / 1000 - 0.3, ease },
        };

  const glowStyle = { '--glow-size': `${glowSize}px`, '--pink': pink } as CSSProperties;
  const maskStyle = { WebkitMaskImage: `url(${image})`, maskImage: `url(${image})` } as CSSProperties;

  let actions: ReactNode = null;
  if (showAction) {
    actions = instant ? (
      <GlowLink href={links.steamTradeOffers} target="_blank" rel="noopener noreferrer" onClick={() => audio.play('tap')}>
        {texts.delivery.steamButton}
      </GlowLink>
    ) : (
      <GlowButton onClick={handleClaim}>{t.claimButton}</GlowButton>
    );
  }

  return (
    <motion.section
      className={`${s.screen} ${instant ? s.instant : ''}`}
      initial={instant ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
    >
      <motion.div
        className={s.flash}
        aria-hidden
        initial={false}
        animate={{ opacity: flash ? 0.9 : 0 }}
        transition={{ duration: flash ? 0.18 : 0.9, ease: 'easeOut' }}
      />

      <div ref={slotRef} className={s.heroSlot} style={glowStyle}>
        {flight !== undefined && (
          <motion.div className={s.hero} {...heroMotion}>
            <motion.div
              className={s.heroLight}
              aria-hidden
              initial={instant ? false : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: r.flashAt / 1000, duration: 1, ease }}
            >
              <div className={s.rays} />
              <div className={s.glow} />
              <div className={s.motes}>
                {Array.from({ length: 7 }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
            </motion.div>
            <div className={`${s.float} ${floating ? s.floating : ''}`}>
              <div className={s.shadow} aria-hidden />
              <img className={s.image} src={image} alt={`${prize.weapon} | ${prize.skin}`} draggable={false} />
              <div className={`${s.sweep} ${sweep || instant ? s.sweeping : ''}`} style={maskStyle} aria-hidden>
                <i />
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <div className={s.info}>
        <motion.h1 className={s.name} {...line(0)}>
          {prize.weapon} <span className={s.separator}>|</span> {prize.skin}
        </motion.h1>
        <div className={s.tags}>
          <motion.span className={s.tag} {...line(1)}>
            {prize.quality}
          </motion.span>
          <motion.span className={`${s.tag} ${s.rarityTag}`} style={{ '--pink': pink } as CSSProperties} {...line(2)}>
            {prize.rarityLabel}
          </motion.span>
        </div>
        <div className={s.stats}>
          <motion.span {...line(3)}>
            {t.floatLabel}: <b>{prize.float}</b>
          </motion.span>
          <motion.span {...line(4)}>
            {t.patternLabel}: <b>{prize.pattern}</b>
          </motion.span>
        </div>
        <motion.p className={s.chance} {...line(5)}>
          {t.dropChance}
        </motion.p>
        <motion.p className={s.connections} {...line(6)}>
          {t.connections}
        </motion.p>
      </div>

      <motion.div className={s.congrats} {...appear(r.congratsAt)}>
        {t.congrats.map((paragraph, i) => (
          <motion.p key={i} {...appear(r.congratsAt + 250 + i * r.congratsStagger)}>
            {paragraph}
          </motion.p>
        ))}
      </motion.div>

      <div className={s.actions}>
        <AnimatePresence>
          {actions && (
            <motion.div
              key="action"
              initial={instant ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease }}
            >
              {actions}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
