import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { texts, timings } from '@/config';
import { audio } from '@/engine/audio/AudioManager';
import { GiftCase, type GiftCaseState } from '@/components/GiftCase/GiftCase';
import { GlowButton } from '@/components/GlowButton/GlowButton';
import { useMuted } from '@/hooks/useMuted';
import s from './Welcome.module.scss';

interface WelcomeProps {
  opening: boolean;
  onOpen: () => void;
  /** Lid pops: the screen flash should rise. */
  onFlash: () => void;
  /** Flash is at full strength: switch to the roulette underneath it. */
  onOpened: () => void;
}

const ease = [0.16, 1, 0.3, 1] as const;

const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: 0.9, delay, ease } }),
  leave: { opacity: 0, y: 12, transition: { duration: 0.35 } },
};

function OpeningCost() {
  const { openingCost, openingCostHighlight } = texts.welcome;
  const at = openingCost.indexOf(openingCostHighlight);
  if (at < 0) return <>{openingCost}</>;
  return (
    <>
      {openingCost.slice(0, at)}
      <span className={s.gold}>{openingCostHighlight}</span>
      {openingCost.slice(at + openingCostHighlight.length)}
    </>
  );
}

export function Welcome({ opening, onOpen, onFlash, onOpened }: WelcomeProps) {
  const t = texts.welcome;
  const w = timings.welcome;
  const muted = useMuted();
  const [caseState, setCaseState] = useState<GiftCaseState>('idle');
  const tapped = useRef(false);
  const callbacks = useRef({ onFlash, onOpened });
  callbacks.current = { onFlash, onOpened };

  useEffect(() => {
    if (!opening) return;
    const { shake, flashIn } = timings.opening;
    setCaseState('shaking');
    audio.play('caseShake');

    const popTimer = window.setTimeout(() => {
      setCaseState('open');
      audio.play('caseOpen');
      audio.play('bells');
      callbacks.current.onFlash();
    }, shake);
    const doneTimer = window.setTimeout(() => callbacks.current.onOpened(), shake + flashIn);

    return () => {
      window.clearTimeout(popTimer);
      window.clearTimeout(doneTimer);
    };
  }, [opening]);

  const handleOpen = () => {
    if (tapped.current) return;
    tapped.current = true;
    audio.unlock();
    audio.play('tap');
    onOpen();
  };

  return (
    <motion.section className={s.welcome} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
      <header className={s.header}>
        <motion.p className={s.greeting} variants={rise} initial="hidden" animate="visible" custom={w.textDelay / 1000}>
          {t.greeting}
        </motion.p>
        <motion.h1
          className={s.nickname}
          variants={rise}
          initial="hidden"
          animate="visible"
          custom={w.textDelay / 1000 + 0.15}
        >
          {t.nickname}
        </motion.h1>
      </header>

      <div className={s.stage}>
        <motion.div
          className={s.caseSlot}
          initial={{ opacity: 0, y: -70, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: w.caseDelay / 1000, type: 'spring', stiffness: 170, damping: 14, mass: 1 }}
        >
          <GiftCase state={caseState} />
        </motion.div>
      </div>

      <AnimatePresence>
        {!opening && (
          <motion.div
            key="info"
            className={s.bottom}
            variants={rise}
            initial="hidden"
            animate="visible"
            exit="leave"
            custom={w.textDelay / 1000 + 0.45}
          >
            <h2 className={s.caseTitle}>{t.title}</h2>
            <div className={s.divider} />
            <p className={s.caseMeta}>{t.casesAvailable}</p>
            <p className={s.caseMeta}>
              <OpeningCost />
            </p>

            <motion.div
              className={s.actions}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: w.buttonDelay / 1000, duration: 0.7, ease }}
            >
              <GlowButton onClick={handleOpen}>{t.openButton}</GlowButton>
              <div className={s.hintSlot}>
                <AnimatePresence>
                  {!muted && (
                    <motion.p
                      key="hint"
                      className={s.hint}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.35 }}
                    >
                      <svg className={s.hintIcon} viewBox="0 0 24 24" aria-hidden>
                        <path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z" fill="currentColor" />
                        <path
                          d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                      </svg>
                      {t.soundHint}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
