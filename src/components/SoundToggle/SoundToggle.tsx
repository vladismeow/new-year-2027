import { motion } from 'framer-motion';
import { texts } from '@/config';
import { audio } from '@/engine/audio/AudioManager';
import { useMuted } from '@/hooks/useMuted';
import s from './SoundToggle.module.scss';

export function SoundToggle() {
  const muted = useMuted();

  const toggle = () => {
    audio.unlock();
    audio.setMuted(!muted);
    if (muted) audio.play('tap');
  };

  return (
    <motion.button
      type="button"
      className={s.toggle}
      onClick={toggle}
      aria-label={muted ? texts.sound.off : texts.sound.on}
      aria-pressed={!muted}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileTap={{ scale: 0.88 }}
      transition={{ duration: 0.4, delay: 0.6 }}
    >
      <svg viewBox="0 0 24 24" aria-hidden>
        <path className={s.speaker} d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z" />
        {muted ? (
          <path className={s.wave} d="M16 9.5l5 5M21 9.5l-5 5" />
        ) : (
          <>
            <path className={s.wave} d="M15.5 9.2a4 4 0 0 1 0 5.6" />
            <path className={s.wave} d="M18.2 6.7a7.6 7.6 0 0 1 0 10.6" />
          </>
        )}
      </svg>
    </motion.button>
  );
}
