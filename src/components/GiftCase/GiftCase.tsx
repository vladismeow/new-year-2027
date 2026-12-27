import { motion, type Transition } from 'framer-motion';
import { caseAppearance, texts, timings } from '@/config';
import { resolveAsset } from '@/engine/assets';
import s from './GiftCase.module.scss';

export type GiftCaseState = 'idle' | 'shaking' | 'open';

const SNOWFLAKE = 'M16 3v26M8.5 6.5l7.5 5 7.5-5M8.5 25.5l7.5-5 7.5 5';

const shakeTransition: Transition = { duration: timings.opening.shake / 1000, ease: 'easeIn' };
const lidTransition: Transition = { duration: 0.55, ease: [0.2, 0.8, 0.3, 1] };

function Snowflake({ x, y }: { x: number; y: number }) {
  return (
    <g className={s.engraving} transform={`translate(${x - 16} ${y - 16})`}>
      {[0, 60, 120].map((angle) => (
        <path key={angle} d={SNOWFLAKE} transform={`rotate(${angle} 16 16)`} />
      ))}
    </g>
  );
}

function SnowCap() {
  return (
    <>
      <path
        className={s.snowShadow}
        d="M30 78c0-7 10-11 22-10 8-5 22-4 30-1 10-5 24-4 32-1 10-3 22-1 28 3l2 10c-3 4-7 4-9 1h-13c-2 7-8 8-9 1H96c-2 4-6 4-8 0H66c-2 9-9 10-9 1H44c-4 3-10 3-14-2z"
        transform="translate(0 1.6)"
      />
      <path
        className={s.snow}
        d="M30 77c0-7 10-11 22-10 8-5 22-4 30-1 10-5 24-4 32-1 10-3 22-1 28 3l2 10c-3 4-7 4-9 1h-13c-2 7-8 8-9 1H96c-2 4-6 4-8 0H66c-2 9-9 10-9 1H44c-4 3-10 3-14-2z"
      />
      <path
        className={s.snow}
        d="M51 50c3-4 9-5 14-3 4-4 11-4 16-1 5-3 12-3 17 0 5-3 12-2 16 1 5-2 11-2 15 0 6-2 12-1 17 2l1 4c-6 1-11 0-15-1-5 2-11 2-15 0-5 2-11 2-16 0-5 3-12 3-17 0-5 2-11 2-16 0-5 2-11 3-17 1z"
      />
    </>
  );
}

function Bow() {
  return (
    <g transform="translate(160 61) scale(1.32) translate(-160 -61)">
      <path className={s.bowTail} d="M156 63c-6 11-12 23-18 35l8-3 2 9c4-14 8-28 12-40z" />
      <path className={s.bowTail} d="M164 63c6 11 12 23 18 35l-8-3-2 9c-4-14-8-28-12-40z" />
      <path className={s.bowLoop} d="M160 60c-12-16-38-22-44-10-4 10 14 18 44 12z" />
      <path className={s.bowLoop} d="M160 60c12-16 38-22 44-10 4 10-14 18-44 12z" />
      <path className={s.bowFold} d="M160 61c-14-7-30-9-36-7 8 4 22 7 36 8z" />
      <path className={s.bowFold} d="M160 61c14-7 30-9 36-7-8 4-22 7-36 8z" />
      <path className={s.bowShine} d="M121 49c4-6 18-4 30 4" />
      <path className={s.bowShine} d="M199 49c-4-6-18-4-30 4" />
      <ellipse className={s.bowKnot} cx="160" cy="61" rx="9" ry="7" />
      <ellipse className={s.bowKnotShine} cx="157" cy="58.5" rx="3.5" ry="2" />
    </g>
  );
}

function Holly() {
  const leaf = 'M0 0c6-7 16-7 23-2-2 1-3 3-2 5-3 0-5 1-6 3-2-1-4-1-6 1-1-2-3-3-5-2C3 3 1 2 0 0z';
  return (
    <g transform="translate(236 62)">
      <path className={s.leaf} d={leaf} transform="rotate(-18)" />
      <path className={s.leaf} d={leaf} transform="rotate(200) scale(0.9)" />
      <path className={s.leafVein} d="M1 0l19-5" />
      <circle className={s.berry} cx="0" cy="-1" r="3.6" />
      <circle className={s.berry} cx="5.5" cy="2" r="3.3" />
      <circle className={s.berry} cx="-1" cy="5" r="3.1" />
      <circle className={s.berryShine} cx="-1" cy="-2.2" r="1" />
      <circle className={s.berryShine} cx="4.6" cy="0.9" r="0.9" />
    </g>
  );
}

function DrawnCase({ state }: { state: GiftCaseState }) {
  return (
    <svg className={s.svg} viewBox="0 0 320 262" aria-hidden>
      <defs>
        <linearGradient id="gc-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a3a68" />
          <stop offset="0.45" stopColor="#17224a" />
          <stop offset="1" stopColor="#0a0f24" />
        </linearGradient>
        <linearGradient id="gc-lid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#33467c" />
          <stop offset="1" stopColor="#1a2550" />
        </linearGradient>
        <linearGradient id="gc-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4c62a3" />
          <stop offset="1" stopColor="#2c3d72" />
        </linearGradient>
        <linearGradient id="gc-sides" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="0.14" stopColor="#000" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.86" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="gc-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff2c8" />
          <stop offset="0.28" stopColor="#f5c46b" />
          <stop offset="0.55" stopColor="#a8742a" />
          <stop offset="0.8" stopColor="#f0c26a" />
          <stop offset="1" stopColor="#7a5220" />
        </linearGradient>
        <linearGradient id="gc-ribbon" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6d0818" />
          <stop offset="0.3" stopColor="#c8162f" />
          <stop offset="0.5" stopColor="#ff4b5e" />
          <stop offset="0.7" stopColor="#c3142c" />
          <stop offset="1" stopColor="#5e0614" />
        </linearGradient>
        <linearGradient id="gc-bow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff6272" />
          <stop offset="0.5" stopColor="#d01a33" />
          <stop offset="1" stopColor="#7a0a1c" />
        </linearGradient>
        <linearGradient id="gc-snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d6e6f6" />
        </linearGradient>
        <linearGradient id="gc-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a9a5a" />
          <stop offset="1" stopColor="#11452a" />
        </linearGradient>
        <radialGradient id="gc-berry" cx="0.35" cy="0.35">
          <stop offset="0" stopColor="#ff6b6b" />
          <stop offset="1" stopColor="#a10d1f" />
        </radialGradient>
        <radialGradient id="gc-medal" cx="0.4" cy="0.35">
          <stop offset="0" stopColor="#1f2c58" />
          <stop offset="1" stopColor="#0a1027" />
        </radialGradient>
        <linearGradient id="gc-gloss" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="gc-seam-light" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="280" y2="0">
          <stop offset="0" stopColor="#ffd37a" stopOpacity="0" />
          <stop offset="0.3" stopColor="#ffd37a" />
          <stop offset="0.7" stopColor="#ffd37a" />
          <stop offset="1" stopColor="#ffd37a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="gc-seam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="gc-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.75" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gc-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="gc-clip">
          <path d="M34 122h252v106q0 12-12 12H46q-12 0-12-12z" />
          <path d="M28 76h264v40q0 5-5 5H33q-5 0-5-5z" />
          <polygon points="50,48 270,48 292,76 28,76" />
        </clipPath>
      </defs>

      <ellipse cx="160" cy="246" rx="140" ry="14" fill="url(#gc-shadow)" />

      {/* Body */}
      <g>
        <rect x="56" y="238" width="22" height="8" rx="2" fill="#070a16" />
        <rect x="242" y="238" width="22" height="8" rx="2" fill="#070a16" />
        <path d="M34 122h252v106q0 12-12 12H46q-12 0-12-12z" fill="url(#gc-body)" />
        <path d="M34 122h252v106q0 12-12 12H46q-12 0-12-12z" fill="url(#gc-sides)" />
        <path d="M34 122h252v40C210 150 110 146 34 170z" fill="url(#gc-gloss)" />
        <rect x="45" y="134" width="230" height="95" rx="7" className={s.inlay} />
        {[
          [51, 140],
          [269, 140],
          [51, 223],
          [269, 223],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" className={s.rivetDim} />
        ))}
        <Snowflake x={94} y={182} />
        <Snowflake x={226} y={182} />
        <rect x="146" y="122" width="28" height="118" fill="url(#gc-ribbon)" />
        <path className={s.stitch} d="M149.5 124v114M170.5 124v114" />
        <rect x="34" y="121" width="252" height="12" fill="url(#gc-seam)" />
        <g className={s.seamGlow}>
          <path d="M40 122.5h240" className={s.seamGlowWide} />
          <path d="M40 122h240" className={s.seamGlowCore} />
        </g>
        <path d="M46 239.5h228" className={s.edgeLight} />

        <circle cx="160" cy="182" r="27" fill="url(#gc-gold)" />
        <circle cx="160" cy="182" r="22.5" fill="url(#gc-medal)" />
        <circle cx="160" cy="182" r="19.5" className={s.medalRing} />
        <text x="160" y="183" className={s.medalText}>
          {texts.welcome.caseEmblem}
        </text>
        <path className={s.medalStar} d="M160 164.5l1.4 3.1 3.1 1.4-3.1 1.4-1.4 3.1-1.4-3.1-3.1-1.4 3.1-1.4z" />
        <path className={s.medalStar} d="M160 191l1.2 2.6 2.6 1.2-2.6 1.2-1.2 2.6-1.2-2.6-2.6-1.2 2.6-1.2z" />

        <path d="M34 204v24q0 12 12 12h24v-7H48q-7 0-7-7v-22z" fill="url(#gc-gold)" />
        <path d="M286 204v24q0 12-12 12h-24v-7h22q7 0 7-7v-22z" fill="url(#gc-gold)" />
        <circle cx="47" cy="227" r="1.8" className={s.rivet} />
        <circle cx="273" cy="227" r="1.8" className={s.rivet} />
      </g>

      {/* Lid */}
      <motion.g
        className={s.lid}
        initial={false}
        animate={state === 'open' ? { y: -90, rotate: -16, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }}
        transition={lidTransition}
      >
        <polygon points="50,48 270,48 292,76 28,76" fill="url(#gc-top)" />
        <polygon points="148.3,48 171.7,48 174,76 146,76" fill="url(#gc-ribbon)" />
        <path d="M28 76h264" className={s.rimLight} />
        <path d="M28 76h264v40q0 5-5 5H33q-5 0-5-5z" fill="url(#gc-lid)" />
        <path d="M28 76h264v40q0 5-5 5H33q-5 0-5-5z" fill="url(#gc-sides)" />
        <rect x="31" y="79" width="258" height="6" rx="3" className={s.lidShine} />
        <rect x="146" y="76" width="28" height="45" fill="url(#gc-ribbon)" />
        <path className={s.stitch} d="M149.5 78v41M170.5 78v41" />
        <rect x="28" y="116.5" width="264" height="3" fill="url(#gc-gold)" opacity="0.9" />
        <path d="M28 76h26v6H35v20h-7z" fill="url(#gc-gold)" />
        <path d="M292 76h-26v6h19v20h7z" fill="url(#gc-gold)" />
        <SnowCap />
        <g transform="translate(320 0) scale(-1 1)">
          <SnowCap />
        </g>
        <Bow />
        <Holly />
      </motion.g>

      {/* Latches */}
      {[92, 228].map((x) => (
        <g key={x} transform={`translate(${x} 120)`}>
          <rect x="-9" y="-13" width="18" height="27" rx="3" fill="url(#gc-gold)" />
          <rect x="-5" y="-6" width="10" height="7" rx="1.5" className={s.latchSlot} />
          <circle cy="8" r="2" className={s.rivet} />
        </g>
      ))}

      <g clipPath="url(#gc-clip)">
        <g className={state === 'idle' ? s.sheenMove : s.sheenHidden}>
          <rect x="-70" y="30" width="46" height="240" fill="url(#gc-sheen)" transform="skewX(-18)" />
        </g>
      </g>
    </svg>
  );
}

export function GiftCase({ state }: { state: GiftCaseState }) {
  return (
    <div className={s.root}>
      <div className={s.rays} aria-hidden />
      <div className={s.halo} aria-hidden />
      <motion.div
        className={s.burst}
        aria-hidden
        initial={false}
        animate={state === 'open' ? { opacity: 1, scale: 2.4 } : { opacity: 0, scale: 0.4 }}
        transition={{ duration: timings.opening.flashIn / 1000, ease: 'easeOut' }}
      />
      <div className={state === 'idle' ? s.float : s.still}>
        <motion.div
          className={s.body}
          initial={false}
          animate={
            state === 'shaking'
              ? {
                  x: [0, -1.5, 2, -3, 3.5, -4.5, 5, -6, 6.5, -7, 7, 0],
                  rotate: [0, -0.6, 0.8, -1.2, 1.4, -1.8, 2, -2.4, 2.6, -2.8, 2.8, 0],
                  scale: [1, 1, 1.01, 1.01, 1.02, 1.02, 1.03, 1.03, 1.04, 1.04, 1.05, 1.06],
                }
              : state === 'open'
                ? { x: 0, rotate: 0, scale: 1.1 }
                : { x: 0, rotate: 0, scale: 1 }
          }
          transition={state === 'shaking' ? shakeTransition : { duration: 0.3 }}
        >
          {caseAppearance.image ? (
            <img className={s.image} src={resolveAsset(caseAppearance.image)} alt="" draggable={false} />
          ) : (
            <DrawnCase state={state} />
          )}
        </motion.div>
      </div>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`${s.sparkle} ${s[`sparkle${i}`]}`} aria-hidden />
      ))}
    </div>
  );
}
