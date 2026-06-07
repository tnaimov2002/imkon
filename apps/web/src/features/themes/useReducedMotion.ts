/**
 * useReducedMotion — true when the user has requested reduced motion via the OS
 * (prefers-reduced-motion) or the platform accessibility preference
 * (data-reduce-motion="true" on <html>). Mirrors the established hook used by
 * oila/crisis/mentor so theme preview motion can be suppressed for
 * motion-sensitive users (WCAG 2.2 — respect reduced-motion).
 */
import { useEffect, useState } from 'react';

function computeReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  const osPref =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const appPref = document.documentElement.dataset.reduceMotion === 'true';
  return osPref || appPref;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(computeReducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(computeReducedMotion());

    update();
    mql.addEventListener('change', update);

    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-reduce-motion'],
    });

    return () => {
      mql.removeEventListener('change', update);
      observer.disconnect();
    };
  }, []);

  return reduced;
}
