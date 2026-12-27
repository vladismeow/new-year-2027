import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { texts, timings } from '@/config';
import type { CaseItem } from '@/config/types';
import { Roulette } from '@/components/Roulette/Roulette';
import s from './CaseOpening.module.scss';

interface CaseOpeningProps {
  items: CaseItem[];
  winIndex: number;
  onLanded: (prizeRect: DOMRect) => void;
}

export function CaseOpening({ items, winIndex, onLanded }: CaseOpeningProps) {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setStarted(true), timings.spin.startDelay);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <motion.section
      className={s.screen}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.7, ease: 'easeOut' } }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className={s.atmosphere} aria-hidden>
        <div className={s.beam} />
        <div className={s.halo} />
        <div className={s.floor} />
      </div>

      <header className={s.header}>
        <h2 className={s.title}>{texts.welcome.title}</h2>
        <p className={s.caption}>{texts.roulette.caption}</p>
      </header>

      <motion.div
        className={s.strip}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      >
        <Roulette items={items} winIndex={winIndex} start={started} onLanded={onLanded} />
      </motion.div>
    </motion.section>
  );
}
