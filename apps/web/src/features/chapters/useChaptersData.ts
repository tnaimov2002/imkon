/**
 * Chapters data hooks — thin wrappers over chaptersApi with loading/error/data
 * states. Empty results are honest (chapters table is currently empty).
 */
import { useState, useEffect, useCallback } from 'react';
import {
  fetchChapters,
  fetchChapter,
  fetchChapterEvents,
  getChaptersErrorMessage,
  type Chapter,
  type ChapterEvent,
} from './chaptersApi';

export type LoadState = 'loading' | 'ready' | 'error';

export function useChapters() {
  const [data, setData] = useState<Chapter[]>([]);
  const [state, setState] = useState<LoadState>('loading');

  const load = useCallback(() => {
    setState('loading');
    fetchChapters()
      .then((rows) => {
        setData(rows);
        setState('ready');
      })
      .catch((err) => {
        console.error('fetchChapters failed:', getChaptersErrorMessage(err));
        setState('error');
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { data, state, refetch: load };
}

export function useChapterDetail(chapterId: string | null) {
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [events, setEvents] = useState<ChapterEvent[]>([]);
  const [state, setState] = useState<LoadState>('loading');

  const load = useCallback(() => {
    if (!chapterId) return;
    setState('loading');
    fetchChapter(chapterId)
      .then(async (c) => {
        setChapter(c);
        if (c) {
          const evs = await fetchChapterEvents(c.city);
          setEvents(evs);
        } else {
          setEvents([]);
        }
        setState('ready');
      })
      .catch((err) => {
        console.error('fetchChapter failed:', getChaptersErrorMessage(err));
        setState('error');
      });
  }, [chapterId]);

  useEffect(() => {
    load();
  }, [load]);

  return { chapter, events, state, refetch: load };
}
