/**
 * URL-as-state screen navigation for the Business Portal.
 * The active sub-screen lives in the `view` search param so views are linkable,
 * shareable, and the browser back/forward buttons work (e.g. ?view=vacancies).
 */
import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export const BP_SCREENS = [
  'landing',
  'dashboard',
  'vacancies',
  'audit',
  'training',
  'tax',
  'certification',
] as const;

export type Screen = (typeof BP_SCREENS)[number];

function isScreen(value: string | null): value is Screen {
  return value !== null && (BP_SCREENS as readonly string[]).includes(value);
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
