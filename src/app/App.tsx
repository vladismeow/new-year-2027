import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { fillerItems, prize, rarities, roulette, storageKeys, timings } from '@/config';
import { audio } from '@/engine/audio/AudioManager';
import { preloadAll } from '@/engine/preload';
import { buildStrip } from '@/engine/roulette/strip';
import { Scene } from '@/components/Scene/Scene';
import { SoundToggle } from '@/components/SoundToggle/SoundToggle';
import { Preloader } from '@/screens/Preloader/Preloader';
import { Welcome } from '@/screens/Welcome/Welcome';
import { CaseOpening } from '@/screens/CaseOpening/CaseOpening';
import { Reward } from '@/screens/Reward/Reward';
import { Delivery } from '@/screens/Delivery/Delivery';
import { phaseReducer } from './phaseMachine';
import { readFlag, writeFlag } from './persistence';
import s from './App.module.scss';

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export function App() {
  const [phase, dispatch] = useReducer(phaseReducer, 'preload');
  const [progress, setProgress] = useState(0);
  const [garlandLit, setGarlandLit] = useState(false);
  const [flash, setFlash] = useState(false);
  const [prizeRect, setPrizeRect] = useState<DOMRect | null>(null);

  const strip = useMemo(
    () =>
      buildStrip({
        fillers: fillerItems,
        prize,
        length: roulette.stripLength,
        winIndex: roulette.winIndex,
        teaseItemId: roulette.teaseItemId,
        teaseOffset: roulette.teaseOffset,
        minRepeatGap: roulette.minRepeatGap,
        seed: roulette.seed,
      }),
    [],
  );

  useEffect(() => {
    let cancelled = false;
    Promise.all([preloadAll(setProgress), wait(timings.preloaderMin)]).then(() => {
      if (!cancelled) dispatch({ type: 'LOADED', alreadyOpened: readFlag(storageKeys.opened) });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Safari only starts audio inside a user gesture: unlock on the first touch anywhere.
  useEffect(() => {
    const unlock = () => audio.unlock();
    const events = ['pointerdown', 'touchend', 'click', 'keydown'] as const;
    events.forEach((e) => window.addEventListener(e, unlock, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, unlock));
  }, []);

  useEffect(() => {
    if (phase === 'preload' || garlandLit) return;
    const id = window.setTimeout(() => setGarlandLit(true), timings.welcome.garlandOnDelay);
    return () => window.clearTimeout(id);
  }, [phase, garlandLit]);

  const handleOpened = useCallback(() => {
    dispatch({ type: 'OPENED' });
    setFlash(false);
  }, []);

  const handleLanded = useCallback((rect: DOMRect) => {
    writeFlag(storageKeys.opened, true);
    setPrizeRect(rect);
    dispatch({ type: 'LANDED' });
  }, []);

  const prizeLit = phase === 'reward' || phase === 'delivery' || phase === 'collected';

  const flashOverlay = (
    <motion.div
      className={s.flash}
      aria-hidden
      initial={false}
      animate={{ opacity: flash ? 1 : 0 }}
      transition={{ duration: (flash ? timings.opening.flashIn : timings.opening.flashOut) / 1000, ease: 'easeOut' }}
    />
  );

  return (
    <Scene
      garlandLit={garlandLit}
      garlandStagger={timings.welcome.garlandBulbStagger}
      accentColor={prizeLit ? rarities[prize.rarity].color : undefined}
      overlay={flashOverlay}
    >
      <AnimatePresence>
        {phase === 'preload' && <Preloader key="preload" progress={progress} />}
        {(phase === 'welcome' || phase === 'opening') && (
          <Welcome
            key="welcome"
            opening={phase === 'opening'}
            onOpen={() => dispatch({ type: 'OPEN' })}
            onFlash={() => setFlash(true)}
            onOpened={handleOpened}
          />
        )}
        {phase === 'spinning' && (
          <CaseOpening key="roulette" items={strip} winIndex={roulette.winIndex} onLanded={handleLanded} />
        )}
        {phase === 'reward' && (
          <Reward key="reward" mode="reveal" from={prizeRect} onClaim={() => dispatch({ type: 'CLAIM' })} />
        )}
        {phase === 'delivery' && <Delivery key="delivery" />}
        {phase === 'collected' && <Reward key="collected" mode="collected" />}
      </AnimatePresence>
      {phase !== 'preload' && <SoundToggle />}
    </Scene>
  );
}
