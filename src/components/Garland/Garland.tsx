import { useMemo, type CSSProperties } from 'react';
import { scene } from '@/config';
import { useElementSize } from '@/hooks/useElementSize';
import s from './Garland.module.scss';

interface GarlandProps {
  /** Bulbs light up one by one when this becomes true. */
  lit: boolean;
  /** Overrides every bulb color, e.g. with the prize rarity color. */
  color?: string;
  /** Delay between neighbouring bulbs lighting up, ms. */
  stagger?: number;
}

interface Bulb {
  x: number;
  y: number;
  tilt: number;
  colorIndex: number;
  twinkleDuration: number;
  twinkleDelay: number;
}

const WIRE_TOP = 2;
const OVERHANG = 12;
const MAX_SPAN = 380;

interface Span {
  x0: number;
  x1: number;
}

/** Quadratic sag between two hooks at the same height. */
function pointOnSpan(span: Span, t: number, sag: number) {
  const cx = (span.x0 + span.x1) / 2;
  const cy = WIRE_TOP + sag * 2;
  const mt = 1 - t;
  return {
    x: mt * mt * span.x0 + 2 * mt * t * cx + t * t * span.x1,
    y: mt * mt * WIRE_TOP + 2 * mt * t * cy + t * t * WIRE_TOP,
  };
}

function buildGarland(width: number) {
  const { sag, bulbSpacing, colors } = scene.garland;
  const left = -OVERHANG;
  const right = width + OVERHANG;
  const spanCount = Math.max(1, Math.round((right - left) / MAX_SPAN));
  const spanWidth = (right - left) / spanCount;

  const spans: Span[] = Array.from({ length: spanCount }, (_, i) => ({
    x0: left + i * spanWidth,
    x1: left + (i + 1) * spanWidth,
  }));

  const wire = spans
    .map((span, i) => {
      const cx = (span.x0 + span.x1) / 2;
      const move = i === 0 ? `M${span.x0},${WIRE_TOP} ` : '';
      return `${move}Q${cx},${WIRE_TOP + sag * 2} ${span.x1},${WIRE_TOP}`;
    })
    .join(' ');

  const bulbs: Bulb[] = [];
  for (const span of spans) {
    const count = Math.max(3, Math.round(spanWidth / bulbSpacing));
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const point = pointOnSpan(span, t, sag);
      const index = bulbs.length;
      bulbs.push({
        x: point.x,
        y: point.y,
        tilt: ((index * 37) % 17) - 8,
        colorIndex: index % colors.length,
        twinkleDuration: 2.2 + ((index * 53) % 19) / 10,
        twinkleDelay: ((index * 29) % 23) / 10,
      });
    }
  }

  return { wire, bulbs, height: WIRE_TOP + sag + 36 };
}

export function Garland({ lit, color, stagger = 55 }: GarlandProps) {
  const [ref, { width }] = useElementSize<HTMLDivElement>();
  const garland = useMemo(() => (width > 0 ? buildGarland(width) : null), [width]);
  const { colors } = scene.garland;

  return (
    <div ref={ref} className={s.garland} aria-hidden>
      {garland && (
        <svg width={width} height={garland.height} viewBox={`0 0 ${width} ${garland.height}`}>
          <defs>
            {colors.map((c, i) => (
              <radialGradient key={c} id={`garland-glow-${i}`}>
                <stop offset="0" stopColor={c} stopOpacity="0.9" />
                <stop offset="0.35" stopColor={c} stopOpacity="0.35" />
                <stop offset="1" stopColor={c} stopOpacity="0" />
              </radialGradient>
            ))}
            {color && (
              <radialGradient id="garland-glow-override">
                <stop offset="0" stopColor={color} stopOpacity="0.95" />
                <stop offset="0.35" stopColor={color} stopOpacity="0.4" />
                <stop offset="1" stopColor={color} stopOpacity="0" />
              </radialGradient>
            )}
          </defs>

          <path className={s.wire} d={garland.wire} />
          <path className={s.wireHighlight} d={garland.wire} />

          {garland.bulbs.map((bulb, i) => {
            const bulbColor = color ?? colors[bulb.colorIndex];
            const glowId = color ? 'garland-glow-override' : `garland-glow-${bulb.colorIndex}`;
            const style = {
              '--on-delay': `${i * stagger}ms`,
              '--twinkle-duration': `${bulb.twinkleDuration}s`,
              '--twinkle-delay': `${bulb.twinkleDelay}s`,
            } as CSSProperties;

            return (
              <g
                key={i}
                className={`${s.bulb} ${lit ? s.lit : ''}`}
                style={style}
                transform={`translate(${bulb.x.toFixed(1)} ${bulb.y.toFixed(1)}) rotate(${bulb.tilt}) scale(${scene.garland.bulbScale})`}
              >
                <g className={s.glow}>
                  <circle className={s.twinkle} cx="0" cy="11" r="17" fill={`url(#${glowId})`} />
                </g>
                <rect className={s.socket} x="-2.6" y="-1" width="5.2" height="5.5" rx="1.2" />
                <ellipse className={s.glass} cx="0" cy="10.5" rx="4" ry="6" fill={bulbColor} />
                <ellipse className={s.shine} cx="-1.3" cy="8.4" rx="1.1" ry="2" />
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
