import { caseAppearance, fillerItems, prize, sounds } from '@/config';
import { resolveAsset } from '@/engine/assets';
import { audio } from '@/engine/audio/AudioManager';

/** Keeps decoded images referenced so the browser does not evict them. */
const retained: HTMLImageElement[] = [];

function imagePaths(): string[] {
  const paths = [...fillerItems, prize].map((item) => item.image);
  if (caseAppearance.image) paths.push(caseAppearance.image);
  return [...new Set(paths)];
}

async function loadImage(path: string) {
  const img = new Image();
  img.decoding = 'async';
  img.src = resolveAsset(path);
  retained.push(img);
  try {
    await img.decode();
  } catch {
    console.warn(`Image failed to load: ${path}`);
  }
}

/** Loads images, sound files and fonts. Resolves even if some assets fail. */
export async function preloadAll(onProgress: (progress: number) => void) {
  const images = imagePaths();
  const soundFiles = Object.values(sounds).filter((s) => s.file).length;
  const total = images.length + soundFiles + 1;
  let done = 0;
  const step = () => onProgress(++done / total);

  await Promise.all([
    ...images.map((path) => loadImage(path).finally(step)),
    audio.loadFiles(step),
    (document.fonts?.ready ?? Promise.resolve()).finally(step),
  ]);
  onProgress(1);
}
