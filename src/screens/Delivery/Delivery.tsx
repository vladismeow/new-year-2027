import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { links, prize, texts, timings } from '@/config';
import { resolveAsset } from '@/engine/assets';
import { audio } from '@/engine/audio/AudioManager';
import { GlowLink } from '@/components/GlowButton/GlowButton';
import s from './Delivery.module.scss';

const ease = [0.16, 1, 0.3, 1] as const;
const smooth = [0.65, 0, 0.35, 1] as const;

/** Box pose per stage: packing, tying, handing to Ded Moroz, arriving. */
const boxPose = [
  { y: 0, scale: 1, rotate: 0 },
  { y: 0, scale: 1, rotate: 0 },
  { y: -46, scale: 0.82, rotate: -3 },
  { y: 0, scale: 1.06, rotate: 0 },
];

export function Delivery() {
  const stages = texts.delivery.stages;
  const stageMs = timings.delivery.total / stages.length;
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timers: number[] = [];
    const stageSounds = [() => audio.play('line'), () => audio.play('bells'), () => audio.play('line', { rate: 1.25 }), () => audio.play('line', { rate: 1.5 })];
    stages.forEach((_, i) =>
      timers.push(
        window.setTimeout(() => {
          setStage(i);
          stageSounds[i % stageSounds.length]();
        }, i * stageMs),
      ),
    );
    timers.push(
      window.setTimeout(() => {
        setDone(true);
        audio.play('complete');
      }, timings.delivery.total),
    );
    return () => timers.forEach(window.clearTimeout);
  }, [stages, stageMs]);

  const packed = stage >= 1;
  const pose = done ? boxPose[3] : boxPose[stage];

  return (
    <motion.section
      className={s.screen}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className={s.stage}>
        <motion.div
          className={s.glow}
          aria-hidden
          animate={{ opacity: stage >= 3 || done ? 1 : 0.45, scale: stage >= 3 || done ? 1.12 : 0.9 }}
          transition={{ duration: 1.6, ease }}
        />
        <div className={`${s.stars} ${stage === 2 ? s.starsOn : ''}`} aria-hidden>
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} />
          ))}
        </div>

        <motion.svg
          className={s.box}
          viewBox="0 0 240 240"
          aria-hidden
          animate={pose}
          transition={{ duration: stageMs / 1000 / 2, ease: smooth }}
        >
          <defs>
            <linearGradient id="dlv-box" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#b3203f" />
              <stop offset="1" stopColor="#5a0c1f" />
            </linearGradient>
            <linearGradient id="dlv-lid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d02b4d" />
              <stop offset="1" stopColor="#8a1530" />
            </linearGradient>
            <linearGradient id="dlv-shade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="rgba(255,255,255,0.12)" />
              <stop offset="0.45" stopColor="rgba(255,255,255,0)" />
              <stop offset="1" stopColor="rgba(0,0,0,0.3)" />
            </linearGradient>
            <linearGradient id="dlv-ribbon" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#c8913a" />
              <stop offset="0.5" stopColor="#ffe3a0" />
              <stop offset="1" stopColor="#c8913a" />
            </linearGradient>
          </defs>

          {/* Inside of the box, visible while the lid is up. */}
          <rect x="54" y="118" width="132" height="14" rx="3" fill="#2a0611" />

          {/* The prize goes into the box. */}
          <motion.image
            href={resolveAsset(prize.image)}
            x="64"
            width="112"
            height="84"
            initial={{ y: 10, opacity: 0 }}
            animate={packed ? { y: 120, opacity: 1 } : { y: 34, opacity: 1 }}
            transition={packed ? { duration: 0.9, ease: smooth } : { duration: 0.9, ease, delay: 0.2 }}
          />

          {/* Box front. */}
          <rect x="50" y="124" width="140" height="92" rx="6" fill="url(#dlv-box)" />
          <rect x="50" y="124" width="140" height="92" rx="6" fill="url(#dlv-shade)" />
          <rect x="50" y="124" width="140" height="10" fill="rgba(0,0,0,0.25)" />
          <rect x="54" y="134" width="132" height="1" fill="rgba(255,227,160,0.35)" />
          <motion.rect
            x="110"
            y="124"
            width="20"
            height="92"
            fill="url(#dlv-ribbon)"
            style={{ transformBox: 'fill-box', originY: 0 }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: packed ? 1 : 0 }}
            transition={{ duration: 0.7, delay: packed ? 1.1 : 0, ease }}
          />
          <motion.rect
            x="50"
            y="160"
            width="140"
            height="14"
            fill="url(#dlv-ribbon)"
            style={{ transformBox: 'fill-box', originX: 0.5 }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: packed ? 1 : 0 }}
            transition={{ duration: 0.7, delay: packed ? 1.4 : 0, ease }}
          />

          {/* Lid: lifted while packing, closes on stage two. */}
          <motion.g
            initial={{ x: -34, y: -96, rotate: -12 }}
            animate={packed ? { x: 0, y: 0, rotate: 0 } : { x: -34, y: -96, rotate: -12 }}
            transition={{ duration: 0.8, delay: packed ? 0.7 : 0, ease: smooth }}
            style={{ transformBox: 'fill-box', originX: 0.5, originY: 1 }}
          >
            <rect x="42" y="102" width="156" height="26" rx="5" fill="url(#dlv-lid)" />
            <rect x="42" y="102" width="156" height="5" rx="2.5" fill="rgba(255,255,255,0.18)" />
            <rect x="110" y="102" width="20" height="26" fill="url(#dlv-ribbon)" opacity={packed ? 1 : 0} />
          </motion.g>

          {/* Bow. */}
          <motion.g
            style={{ transformBox: 'fill-box', originX: 0.5, originY: 1 }}
            initial={{ scale: 0, opacity: 0 }}
            animate={packed ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 13, delay: packed ? 1.9 : 0 }}
          >
            <path d="M120 102 C 96 70, 70 82, 84 100 C 92 108, 108 106, 120 102 Z" fill="url(#dlv-ribbon)" />
            <path d="M120 102 C 144 70, 170 82, 156 100 C 148 108, 132 106, 120 102 Z" fill="url(#dlv-ribbon)" />
            <path d="M114 104 L 100 128 L 110 126 L 116 134 Z" fill="#d8a64c" />
            <path d="M126 104 L 140 128 L 130 126 L 124 134 Z" fill="#d8a64c" />
            <circle cx="120" cy="102" r="8" fill="#ffe3a0" />
          </motion.g>
        </motion.svg>
      </div>

      <div className={s.status}>
        <AnimatePresence mode="wait">
          <motion.p
            key={done ? 'done' : stage}
            className={done ? s.doneTitle : s.message}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease }}
          >
            {done ? texts.delivery.done : stages[stage]}
          </motion.p>
        </AnimatePresence>

        <div className={s.progress} aria-hidden>
          {stages.map((_, i) => (
            <span key={i} className={s.segment}>
              <motion.i
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: stageMs / 1000, delay: (i * stageMs) / 1000, ease: 'linear' }}
              />
            </span>
          ))}
        </div>
      </div>

      <div className={s.actions}>
        <AnimatePresence>
          {done && (
            <motion.div
              key="steam"
              className={s.final}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease }}
            >
              <p className={s.hint}>{texts.delivery.doneHint}</p>
              <GlowLink href={links.steamTradeOffers} target="_blank" rel="noopener noreferrer" onClick={() => audio.play('tap')}>
                {texts.delivery.steamButton}
              </GlowLink>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
