/**
 * useReducedMotion — true when the user prefers reduced motion.
 *
 * Honors BOTH signals:
 *   1. The OS-level `prefers-reduced-motion: reduce` media query.
 *   2. The app's own opt-in, which useAccessibility writes as
 *      `data-reduce-motion="true"` on <html>.
 *
 * Kept inside the crisis feature folder (the shared hooks directory is owned
 * elsewhere). Pure read-only; safe to use anywhere in this feature.
 */
import { useEffect, useState } from 'react';

function computeReduced(): boolean {
  if (typeof window === 'undefined') return false;
  const osReduced = window.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const appReduced =
    document.documentElement.dataset.reduceMotion === 'true';
  return Boolean(osReduced) || appReduced;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(computeReduced);

  useEffect(() => {
    const update = () => setReduced(computeReduced());

    const mql = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    mql?.addEventListener?.('change', update);

    // Watch the <html> data attribute toggled by the accessibility settings.
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-reduce-motion'],
    });

    update();

    return () => {
      mql?.removeEventListener?.('change', update);
      observer.disconnect();
    };
  }, []);

  return reduced;
}
