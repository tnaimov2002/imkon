/**
 * Emergency Response — React hooks.
 *
 * useActiveEmergency drives the live status view: it loads the event +
 * notifications + acks, subscribes to Realtime for truthful updates, and
 * computes a client-side "call 103 now" re-prompt from the event deadlines as
 * the RELIABLE FALLBACK (works even if the pg_cron escalation is disabled).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  fetchContacts,
  fetchEvent,
  fetchEventNotifications,
  fetchEventAcks,
  fetchActiveEvent,
  fetchRegionConfig,
  isTerminal,
  type EmergencyContact,
  type EmergencyEvent,
  type EmergencyNotification,
  type EmergencyAck,
  type RegionConfig,
} from './emergencyApi';

/* ── Contacts ── */
export function useEmergencyContacts(userId: string | undefined) {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!userId) {
      setContacts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setContacts(await fetchContacts(userId));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'load_error');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { contacts, loading, error, reload };
}

/* ── Region config (tier gating + timeouts) ── */
export function useRegionConfig() {
  const [config, setConfig] = useState<RegionConfig | null>(null);
  useEffect(() => {
    let alive = true;
    void fetchRegionConfig().then((c) => {
      if (alive) setConfig(c);
    });
    return () => {
      alive = false;
    };
  }, []);
  return config;
}

/* ── Active emergency (live status) ── */
export interface ActiveEmergencyState {
  event: EmergencyEvent | null;
  notifications: EmergencyNotification[];
  acks: EmergencyAck[];
  loading: boolean;
  /** True once the notify deadline has passed with no responder accept. */
  shouldPromptCall103: boolean;
  setEventId: (id: string | null) => void;
  refresh: () => Promise<void>;
}

export function useActiveEmergency(userId: string | undefined): ActiveEmergencyState {
  const [eventId, setEventId] = useState<string | null>(null);
  const [event, setEvent] = useState<EmergencyEvent | null>(null);
  const [notifications, setNotifications] = useState<EmergencyNotification[]>([]);
  const [acks, setAcks] = useState<EmergencyAck[]>([]);
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(() => 0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    if (!eventId) {
      setEvent(null);
      setNotifications([]);
      setAcks([]);
      return;
    }
    const [ev, ns, as] = await Promise.all([
      fetchEvent(eventId),
      fetchEventNotifications(eventId),
      fetchEventAcks(eventId),
    ]);
    setEvent(ev);
    setNotifications(ns);
    setAcks(as);
  }, [eventId]);

  // Resume any still-active event on mount.
  useEffect(() => {
    let alive = true;
    if (!userId) return;
    setLoading(true);
    void fetchActiveEvent(userId)
      .then((ev) => {
        if (alive && ev) setEventId(ev.id);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Realtime: truthful updates to the event, its notifications and acks.
  useEffect(() => {
    if (!eventId) return;
    const channel = supabase
      .channel(`emergency:${eventId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'emergency_events', filter: `id=eq.${eventId}` }, () => void refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'emergency_notifications', filter: `event_id=eq.${eventId}` }, () => void refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'emergency_acknowledgments', filter: `event_id=eq.${eventId}` }, () => void refresh())
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [eventId, refresh]);

  // 1s clock — drives the client-side call-103 re-prompt (reliable fallback).
  useEffect(() => {
    if (!event || isTerminal(event.status)) {
      if (tickRef.current) clearInterval(tickRef.current);
      return;
    }
    setNow(Date.now());
    tickRef.current = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [event]);

  const hasResponder = acks.some((a) => a.action === 'responding' || a.action === 'resolved');
  const deadlinePassed =
    !!event?.notify_deadline_at && now > 0 && Date.parse(event.notify_deadline_at) < now;
  const shouldPromptCall103 =
    !!event &&
    !isTerminal(event.status) &&
    (event.prompt_call_103 || event.escalation_level > 0 || (deadlinePassed && !hasResponder));

  return { event, notifications, acks, loading, shouldPromptCall103, setEventId, refresh };
}

/* ── Responder side (recipient reads via RLS recipient policy) ── */
export function useRespondEvent(eventId: string | undefined) {
  const [event, setEvent] = useState<EmergencyEvent | null>(null);
  const [acks, setAcks] = useState<EmergencyAck[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!eventId) return;
    setLoading(true);
    try {
      const [ev, as] = await Promise.all([fetchEvent(eventId), fetchEventAcks(eventId)]);
      if (!ev) setError('not_found');
      setEvent(ev);
      setAcks(as);
      setError(ev ? null : 'not_found');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'load_error');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!eventId) return;
    const channel = supabase
      .channel(`emergency-respond:${eventId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'emergency_events', filter: `id=eq.${eventId}` }, () => void refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'emergency_acknowledgments', filter: `event_id=eq.${eventId}` }, () => void refresh())
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [eventId, refresh]);

  return { event, acks, loading, error, refresh };
}
