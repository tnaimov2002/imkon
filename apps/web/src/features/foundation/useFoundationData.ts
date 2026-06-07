/**
 * Foundation data hooks — thin React wrappers over foundationApi that expose
 * loading / error / data states. No fabrication: an empty result is honest.
 */
import { useState, useEffect, useCallback } from 'react';
import {
  fetchFoundationCampaigns,
  fetchFoundationStats,
  getFoundationErrorMessage,
  type FoundationCampaign,
  type FoundationStats,
} from './foundationApi';

export type LoadState = 'loading' | 'ready' | 'error';

export function useFoundationCampaigns(category?: string) {
  const [data, setData] = useState<FoundationCampaign[]>([]);
  const [state, setState] = useState<LoadState>('loading');

  const load = useCallback(() => {
    setState('loading');
    fetchFoundationCampaigns(category)
      .then((rows) => {
        setData(rows);
        setState('ready');
      })
      .catch((err) => {
        console.error('fetchFoundationCampaigns failed:', getFoundationErrorMessage(err));
        setState('error');
      });
  }, [category]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, state, refetch: load };
}

export function useFoundationStats() {
  const [data, setData] = useState<FoundationStats | null>(null);
  const [state, setState] = useState<LoadState>('loading');

  const load = useCallback(() => {
    setState('loading');
    fetchFoundationStats()
      .then((s) => {
        setData(s);
        setState('ready');
      })
      .catch((err) => {
        console.error('fetchFoundationStats failed:', getFoundationErrorMessage(err));
        setState('error');
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { data, state, refetch: load };
}
