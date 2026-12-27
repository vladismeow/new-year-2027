const files = import.meta.glob('/src/assets/**/*.{png,webp,avif,jpg,jpeg,svg,mp3,m4a,aac,wav}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

/** Resolves a config path like `skins/ak47.webp` (relative to `src/assets/`) to a hashed URL. */
export function resolveAsset(path: string): string {
  const url = files[`/src/assets/${path.replace(/^\/+/, '')}`];
  if (!url) throw new Error(`Asset not found: src/assets/${path}`);
  return url;
}
