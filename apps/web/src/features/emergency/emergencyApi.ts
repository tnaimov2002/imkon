/**
 * Emergency Response — typed data-access layer (Tier 0/1/2).
 *
 * Honest by construction: nothing here ever claims a response that has not
 * verifiably happened. SMS delivery state comes from the server
 * (emergency_notifications.status), acknowledgments from real recipient action.
 *
 * Tables / RPCs (all public, RLS-scoped to auth.uid()):
 *   - emergency_contacts        (CRUD; own rows)
 *   - emergency_events          (read; created via submit_emergency RPC)
 *   - emergency_notifications   (read; created by submit_emergency / edge fn)
 *   - emergency_acknowledgments (read; created via acknowledge_emergency RPC)
 *   - emergency_region_config   (read; tier gating + timeouts)
 *   - RPCs: submit_emergency, acknowledge_emergency, cancel_emergency
 *   - Edge fn: emergency-dispatch (real SMS send / honest-pending)
 */
import { supabase, supabaseAny } from '@/lib/supabase';

/* Reuse the canonical national numbers + geolocation from the crisis layer so
 * there is one source of truth (never fabricates coordinates). */
export {
  NATIONAL_NUMBERS,
  getCurrentPosition,
  type Coords,
} from '@/features/crisis/crisisApi';

/* ── Row shapes ── */

export interface EmergencyContact {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  relationship: string | null;
  is_primary: boolean | null;
  notify_on_crisis: boolean | null;
  contact_user_id: string | null;
  priority: number;
  source_network: 'manual' | 'buddy' | 'family' | 'chapter';
  notify_channels: string[];
  is_active: boolean;
  consent_to_notify: boolean;
  consent_recorded_at: string | null;
  created_at: string | null;
}

export type EmergencyEventType = 'medical' | 'psychological' | 'safety' | 'other';
export type EmergencyStatus =
  | 'draft' | 'submitted' | 'notifying' | 'delivered' | 'acknowledged'
  | 'responding' | 'resolved' | 'cancelled' | 'expired_unanswered';

export interface EmergencyEvent {
  id: string;
  user_id: string;
  assistance_request_id: string | null;
  event_type: EmergencyEventType;
  severity: string;
  status: EmergencyStatus;
  consented_location: boolean;
  location_lat: number | null;
  location_lng: number | null;
  prompt_call_103: boolean;
  primary_emergency_number: string;
  escalation_level: number;
  notify_deadline_at: string | null;
  expire_at: string | null;
  last_escalated_at: string | null;
  resolved_at: string | null;
  resolution: string | null;
  resolved_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmergencyNotification {
  id: string;
  event_id: string;
  contact_id: string | null;
  recipient_user_id: string | null;
  recipient_name: string | null;
  recipient_phone: string | null;
  channel: 'sms' | 'in_app' | 'push';
  status: 'queued' | 'sent' | 'delivered' | 'failed' | 'pending_config';
  error: string | null;
  queued_at: string;
  sent_at: string | null;
}

export interface EmergencyAck {
  id: string;
  event_id: string;
  responder_user_id: string | null;
  responder_label: string | null;
  action: 'seen' | 'responding' | 'resolved';
  created_at: string;
}

export interface RegionConfig {
  region: string;
  tier2_enabled: boolean;
  notify_timeout_seconds: number;
  total_window_seconds: number;
}

/** A contact candidate sourced from the user's trusted network (Oila/family). */
export interface NetworkContact {
  name: string;
  phone: string | null;
  relationship: string | null;
  source: 'family';
}

/* ── Region config ── */

export async function fetchRegionConfig(): Promise<RegionConfig> {
  const { data } = await supabaseAny
    .from('emergency_region_config')
    .select('*')
    .eq('region', '_default')
    .maybeSingle();
  return (
    (data as RegionConfig) ?? {
      region: '_default',
      tier2_enabled: false,
      notify_timeout_seconds: 120,
      total_window_seconds: 900,
    }
  );
}

/* ── Contacts CRUD ── */

export async function fetchContacts(userId: string): Promise<EmergencyContact[]> {
  const { data, error } = await supabaseAny
    .from('emergency_contacts')
    .select('*')
    .eq('user_id', userId)
    .order('is_primary', { ascending: false })
    .order('priority', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as EmergencyContact[];
}

export interface NewContact {
  name: string;
  phone: string;
  relationship?: string | null;
  is_primary?: boolean;
  notify_on_crisis?: boolean;
  notify_channels?: string[];
  priority?: number;
  source_network?: EmergencyContact['source_network'];
  contact_user_id?: string | null;
  consent_to_notify?: boolean;
}

export async function createContact(
  userId: string,
  c: NewContact,
): Promise<{ data: EmergencyContact | null; error: string | null }> {
  const payload = {
    user_id: userId,
    name: c.name.trim(),
    phone: c.phone.trim(),
    relationship: c.relationship ?? null,
    is_primary: c.is_primary ?? false,
    notify_on_crisis: c.notify_on_crisis ?? true,
    notify_channels: c.notify_channels ?? ['sms', 'in_app'],
    priority: c.priority ?? 100,
    source_network: c.source_network ?? 'manual',
    contact_user_id: c.contact_user_id ?? null,
    consent_to_notify: c.consent_to_notify ?? false,
    consent_recorded_at: c.consent_to_notify ? new Date().toISOString() : null,
  };
  const { data, error } = await supabaseAny
    .from('emergency_contacts')
    .insert(payload)
    .select('*')
    .single();
  return { data: (data as EmergencyContact) ?? null, error: error?.message ?? null };
}

export async function updateContact(
  id: string,
  patch: Partial<NewContact>,
): Promise<{ ok: boolean; error: string | null }> {
  const payload: Record<string, unknown> = { ...patch };
  if ('consent_to_notify' in patch) {
    payload.consent_recorded_at = patch.consent_to_notify ? new Date().toISOString() : null;
  }
  const { error } = await supabaseAny.from('emergency_contacts').update(payload).eq('id', id);
  return { ok: !error, error: error?.message ?? null };
}

export async function deleteContact(id: string): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabaseAny.from('emergency_contacts').delete().eq('id', id);
  return { ok: !error, error: error?.message ?? null };
}

/** Candidate contacts from the user's family (Oila) — name + phone available. */
export async function fetchFamilyCandidates(userId: string): Promise<NetworkContact[]> {
  try {
    const { data } = await supabaseAny
      .from('family_members')
      .select('name, phone, relationship')
      .eq('user_id', userId);
    return ((data ?? []) as Array<{ name: string; phone: string | null; relationship: string | null }>)
      .filter((m) => m.phone && m.phone.trim())
      .map((m) => ({ name: m.name, phone: m.phone, relationship: m.relationship, source: 'family' as const }));
  } catch {
    return [];
  }
}

/* ── Emergency event lifecycle ── */

export interface SubmitEmergencyInput {
  event_type?: EmergencyEventType;
  severity?: string;
  consented_location?: boolean;
  location_lat?: number | null;
  location_lng?: number | null;
  description?: string;
}

export interface SubmitEmergencyResult {
  event_id: string;
  assistance_request_id: string | null;
  queued_count: number;
}

/** Create the event, mirror the operator request, queue notifications. Throws
 *  on failure so the caller can show an HONEST error + fall back to 103. */
export async function submitEmergency(
  input: SubmitEmergencyInput,
): Promise<SubmitEmergencyResult> {
  const { data, error } = await supabaseAny.rpc('submit_emergency', {
    p_event_type: input.event_type ?? 'other',
    p_severity: input.severity ?? 'high',
    p_consented_location: input.consented_location ?? false,
    p_location_lat: input.location_lat ?? null,
    p_location_lng: input.location_lng ?? null,
    p_description: input.description ?? 'Emergency help requested via IMKON beacon.',
  });
  if (error) throw new Error(error.message);
  const r = (data ?? {}) as Record<string, unknown>;
  return {
    event_id: String(r.event_id ?? ''),
    assistance_request_id: (r.assistance_request_id as string | null) ?? null,
    queued_count: Number(r.queued_count ?? 0),
  };
}

/** Fire the SMS dispatch edge function. Returns honest delivery posture; never
 *  throws (SMS is best-effort — the event + in-app alerts already persisted). */
export async function dispatchSms(
  eventId: string,
): Promise<{ smsConfigured: boolean; status: string; sent: number; queued: number }> {
  try {
    const { data, error } = await supabase.functions.invoke('emergency-dispatch', {
      body: { event_id: eventId },
    });
    if (error) return { smsConfigured: false, status: 'invoke_error', sent: 0, queued: 0 };
    const r = (data ?? {}) as Record<string, unknown>;
    return {
      smsConfigured: Boolean(r.sms_configured),
      status: String(r.status ?? 'unknown'),
      sent: Number(r.sent ?? 0),
      queued: Number(r.queued ?? 0),
    };
  } catch {
    return { smsConfigured: false, status: 'invoke_error', sent: 0, queued: 0 };
  }
}

export async function acknowledgeEmergency(
  eventId: string,
  action: 'seen' | 'responding' | 'resolved',
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabaseAny.rpc('acknowledge_emergency', {
    p_event_id: eventId,
    p_action: action,
  });
  return { ok: !error, error: error?.message ?? null };
}

export async function cancelEmergency(
  eventId: string,
  note?: string,
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabaseAny.rpc('cancel_emergency', {
    p_event_id: eventId,
    p_note: note ?? null,
  });
  return { ok: !error, error: error?.message ?? null };
}

/* ── Reads ── */

export async function fetchEvent(eventId: string): Promise<EmergencyEvent | null> {
  const { data } = await supabaseAny.from('emergency_events').select('*').eq('id', eventId).maybeSingle();
  return (data as EmergencyEvent) ?? null;
}

/** The caller's most recent still-active event (for resuming the status view). */
export async function fetchActiveEvent(userId: string): Promise<EmergencyEvent | null> {
  const { data } = await supabaseAny
    .from('emergency_events')
    .select('*')
    .eq('user_id', userId)
    .in('status', ['submitted', 'notifying', 'delivered', 'acknowledged', 'responding'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as EmergencyEvent) ?? null;
}

export async function fetchEventNotifications(eventId: string): Promise<EmergencyNotification[]> {
  const { data } = await supabaseAny
    .from('emergency_notifications')
    .select('*')
    .eq('event_id', eventId)
    .order('queued_at', { ascending: true });
  return (data ?? []) as EmergencyNotification[];
}

export async function fetchEventAcks(eventId: string): Promise<EmergencyAck[]> {
  const { data } = await supabaseAny
    .from('emergency_acknowledgments')
    .select('*')
    .eq('event_id', eventId)
    .order('created_at', { ascending: true });
  return (data ?? []) as EmergencyAck[];
}

/* ── Terminal-state helper ── */

export const TERMINAL_STATUSES: EmergencyStatus[] = ['resolved', 'cancelled', 'expired_unanswered'];
export function isTerminal(status: EmergencyStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}
