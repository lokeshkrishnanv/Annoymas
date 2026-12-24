import { useEffect, useState } from 'react';

/*
 * Wait until the given faces have really loaded (spec 8.9: the postcard letters render only after
 * document.fonts.ready). document.fonts.check() returns true when no @font-face is declared yet,
 * so we trust only fonts.load() results that actually returned faces, retrying while the Google
 * stylesheet is still arriving. Gives up after about 4 s and renders anyway.
 */
export function useFontsReady(specs: readonly string[]): boolean {
  const key = specs.join('|');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (typeof document === 'undefined' || !('fonts' in document)) {
      setReady(true);
      return;
    }
    let alive = true;
    let tries = 0;
    let timer = 0;
    const attempt = () => {
      Promise.all(key.split('|').map((s) => document.fonts.load(s)))
        .then((lists) => {
          if (!alive) return;
          if (lists.every((l) => l.length > 0) || tries >= 14) {
            void document.fonts.ready.then(() => {
              if (alive) setReady(true);
            });
            return;
          }
          tries += 1;
          timer = window.setTimeout(attempt, 300);
        })
        .catch(() => {
          if (alive) setReady(true);
        });
    };
    attempt();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [key]);
  return ready;
}
