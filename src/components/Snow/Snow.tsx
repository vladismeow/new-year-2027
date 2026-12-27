import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { scene } from '@/config';
import s from './Snow.module.scss';

type SnowLayer = 'back' | 'front';

interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  swayAmplitude: number;
  swayFrequency: number;
  phase: number;
  opacity: number;
}

interface LayerPreset {
  density: number;
  radius: [number, number];
  speed: [number, number];
  sway: [number, number];
  opacity: [number, number];
}

const presets: Record<SnowLayer, LayerPreset> = {
  back: {
    density: scene.snow.backDensity,
    radius: [0.7, 2.1],
    speed: [16, 42],
    sway: [6, 18],
    opacity: [0.3, 0.75],
  },
  front: {
    density: scene.snow.frontDensity,
    radius: [3, 6.5],
    speed: [55, 105],
    sway: [14, 34],
    opacity: [0.35, 0.8],
  },
};

const MAX_DPR = 2;
const MAX_FRAME_DT = 0.05;

const random = (min: number, max: number) => min + Math.random() * (max - min);

function createSprite(softness: number) {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(softness, 'rgba(235,245,255,0.85)');
  gradient.addColorStop(1, 'rgba(220,235,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

function createFlake(preset: LayerPreset, width: number, height: number, anywhere: boolean): Flake {
  const radius = random(...preset.radius);
  return {
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : -radius * 2,
    radius,
    speed: random(...preset.speed),
    swayAmplitude: random(...preset.sway),
    swayFrequency: random(0.25, 0.7),
    phase: Math.random() * Math.PI * 2,
    opacity: random(...preset.opacity),
  };
}

export function Snow({ layer }: { layer: SnowLayer }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const preset = presets[layer];
    const sprite = createSprite(layer === 'front' ? 0.25 : 0.4);
    const motionFactor = reducedMotion ? scene.snow.reducedMotionFactor : 1;
    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = Math.round(((width * height) / 100_000) * preset.density * motionFactor);
      if (flakes.length > target) flakes.length = target;
      while (flakes.length < target) flakes.push(createFlake(preset, width, height, true));
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let frame = 0;
    let last = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, MAX_FRAME_DT) * motionFactor;
      last = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.y += flake.speed * dt;
        const x =
          flake.x + Math.sin(elapsed * flake.swayFrequency * Math.PI * 2 + flake.phase) * flake.swayAmplitude;

        if (flake.y - flake.radius * 2 > height) {
          Object.assign(flake, createFlake(preset, width, height, false));
          continue;
        }

        const size = flake.radius * 2;
        ctx.globalAlpha = flake.opacity;
        ctx.drawImage(sprite, x - flake.radius, flake.y - flake.radius, size, size);
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [layer, reducedMotion]);

  return <canvas ref={canvasRef} className={`${s.snow} ${s[layer]}`} aria-hidden />;
}
