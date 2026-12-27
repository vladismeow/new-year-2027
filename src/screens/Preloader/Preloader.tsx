import { motion } from 'framer-motion';
import { texts } from '@/config';
import s from './Preloader.module.scss';

export function Preloader({ progress }: { progress: number }) {
  return (
    <motion.section
      className={s.preloader}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
    >
      <svg className={s.flake} viewBox="0 0 64 64" aria-hidden>
        <g>
          {[0, 60, 120].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 32 32)`}>
              <path d="M32 6v52" />
              <path d="M26 11l6 5 6-5M26 53l6-5 6 5" />
              <path d="M27 21l5 4 5-4M27 43l5-4 5 4" />
            </g>
          ))}
        </g>
      </svg>
      <div className={s.bar} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
        <div className={s.fill} style={{ transform: `scaleX(${progress})` }} />
      </div>
      <p className={s.label}>{texts.preloader.label}</p>
    </motion.section>
  );
}
