import type { ReactNode } from 'react';
import { Garland } from '@/components/Garland/Garland';
import { Snow } from '@/components/Snow/Snow';
import s from './Scene.module.scss';

interface SceneProps {
  children: ReactNode;
  /** Rendered above snow and garland (e.g. full-screen flash). */
  overlay?: ReactNode;
  garlandLit: boolean;
  /** Tints the garland, e.g. with the prize rarity color. */
  accentColor?: string;
  garlandStagger?: number;
}

export function Scene({ children, overlay, garlandLit, accentColor, garlandStagger }: SceneProps) {
  return (
    <div className={s.scene}>
      <div className={s.backdrop} aria-hidden>
        <div className={s.poolCool} />
        <div className={s.poolWarm} />
        <div className={s.grain} />
        <div className={s.vignette} />
      </div>
      <Snow layer="back" />
      <main className={s.content}>{children}</main>
      <Snow layer="front" />
      <Garland lit={garlandLit} color={accentColor} stagger={garlandStagger} />
      {overlay}
    </div>
  );
}
