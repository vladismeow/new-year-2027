import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import s from './GlowButton.module.scss';

type Variant = 'primary' | 'ghost';

interface GlowButtonProps extends HTMLMotionProps<'button'> {
  variant?: Variant;
}

interface GlowLinkProps extends HTMLMotionProps<'a'> {
  variant?: Variant;
}

function Decor({ variant, children }: { variant: Variant; children: ReactNode }) {
  return (
    <>
      {variant === 'primary' && <span className={s.halo} aria-hidden />}
      {variant === 'primary' && <span className={s.sheen} aria-hidden />}
      <span className={s.label}>{children}</span>
    </>
  );
}

export function GlowButton({ variant = 'primary', className, children, ...rest }: GlowButtonProps) {
  return (
    <motion.button
      type="button"
      className={`${s.button} ${s[variant]} ${className ?? ''}`}
      whileTap={{ scale: 0.95 }}
      {...rest}
    >
      <Decor variant={variant}>{children as ReactNode}</Decor>
    </motion.button>
  );
}

/** Same look as `GlowButton`, for external links. */
export function GlowLink({ variant = 'primary', className, children, ...rest }: GlowLinkProps) {
  return (
    <motion.a className={`${s.button} ${s[variant]} ${className ?? ''}`} whileTap={{ scale: 0.95 }} {...rest}>
      <Decor variant={variant}>{children as ReactNode}</Decor>
    </motion.a>
  );
}
