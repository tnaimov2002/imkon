/**
 * URL-as-state screen navigation for Predictive Health.
 * The active screen lives in the `view` search param so views are linkable and
 * the browser back button works (e.g. ?view=medications).
 */
import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export const PH_SCREENS = [
  'landing',
  'dashboard',
  'symptoms',
  'medications',
  'wearables',
  'risk',
  'appointments',
] as const;

export type Screen = (typeof PH_SCREENS)[number];

function isScreen(value: string | null): value is Screen {
  return value !== null && (PH_SCREENS as readonly string[]).includes(value);
}

export function useScreen(): {
  screen: Screen;
  setScreen: (s: Screen) => void;
  goTo: (s: Screen) => () => void;
} {
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get('view');
  const screen: Screen = isScreen(raw) ? raw : 'landing';

  const setScreen = useCallback(
    (s: Screen) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (s === 'landing') {
            next.delete('view');
          } else {
            next.set('view', s);
          }
          return next;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  const goTo = useCallback((s: Screen) => () => setScreen(s), [setScreen]);

  return { screen, setScreen, goTo };
}
