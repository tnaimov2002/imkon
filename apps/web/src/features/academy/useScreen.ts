/**
 * URL-as-state screen navigation for IMKON Academy.
 *
 * The active sub-screen lives in the `screen` search param and the selected
 * course in `slug`, so views are linkable and the browser back button works
 * (e.g. ?screen=detail&slug=canva-design). Mirrors the predictive-health
 * useScreen pattern already established in this codebase.
 */
import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export const ACADEMY_SCREENS = [
  'landing',
  'catalog',
  'detail',
  'learn',
  'my-courses',
  'paths',
  'instructors',
  'certificates',
  'live',
] as const;

export type AcademyScreen = (typeof ACADEMY_SCREENS)[number];

function isScreen(value: string | null): value is AcademyScreen {
  return value !== null && (ACADEMY_SCREENS as readonly string[]).includes(value);
}

export interface UseAcademyScreen {
  screen: AcademyScreen;
  slug: string | null;
  /** Optional catalog category preselect, carried in the `cat` search param. */
  category: string | null;
  go: (s: AcademyScreen) => () => void;
  openCourse: (slug: string) => void;
  startLearning: (slug: string) => void;
  /** Open the catalog pre-filtered to a category (URL-as-state). */
  openCatalogCategory: (category: string) => void;
  back: (s: AcademyScreen) => () => void;
}

export function useScreen(): UseAcademyScreen {
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get('screen');
  const screen: AcademyScreen = isScreen(raw) ? raw : 'landing';
  const slug = searchParams.get('slug');
  const category = searchParams.get('cat');

  const navigate = useCallback(
    (s: AcademyScreen, nextSlug?: string | null, nextCategory?: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (s === 'landing') {
            next.delete('screen');
          } else {
            next.set('screen', s);
          }
          if (nextSlug === undefined) {
            // keep existing slug
          } else if (nextSlug === null) {
            next.delete('slug');
          } else {
            next.set('slug', nextSlug);
          }
          if (nextCategory === undefined) {
            // keep existing category
          } else if (nextCategory === null) {
            next.delete('cat');
          } else {
            next.set('cat', nextCategory);
          }
          return next;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  // Leaving a screen clears slug + category so views never inherit stale state.
  const go = useCallback((s: AcademyScreen) => () => navigate(s, null, null), [navigate]);
  const back = useCallback((s: AcademyScreen) => () => navigate(s), [navigate]);
  const openCourse = useCallback((s: string) => navigate('detail', s), [navigate]);
  const startLearning = useCallback((s: string) => navigate('learn', s), [navigate]);
  const openCatalogCategory = useCallback(
    (c: string) => navigate('catalog', null, c),
    [navigate],
  );

  return { screen, slug, category, go, openCourse, startLearning, openCatalogCategory, back };
}
