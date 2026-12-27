export function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function writeFlag(key: string, value: boolean) {
  try {
    if (value) localStorage.setItem(key, '1');
    else localStorage.removeItem(key);
  } catch {
    // Storage can be unavailable (private mode, disabled cookies); the flag is optional.
  }
}

/**
 * Development only: `?reset` in the URL or `window.__resetGift()` forgets the opened case.
 * Callers must guard with `import.meta.env.DEV` so production builds drop it.
 */
export function installDevReset(key: string) {
  const reset = () => writeFlag(key, false);
  (window as unknown as { __resetGift: () => void }).__resetGift = () => {
    reset();
    window.location.reload();
  };

  const url = new URL(window.location.href);
  if (url.searchParams.has('reset')) {
    reset();
    url.searchParams.delete('reset');
    window.history.replaceState(null, '', url);
  }
}
