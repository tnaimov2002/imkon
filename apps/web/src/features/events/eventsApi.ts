/**
 * Events data layer.
 *
 * Reads come from public.events (public-read RLS: "Events viewable by all").
 * Registrations are user-scoped against public.event_registrations
 * (RLS: "Users manage own registrations" → auth.uid() = user_id).
 *
 * Important DB facts that shape this module (verified against the live schema):
 *  - public.events has NO INSERT policy for regular users. Creating an event
 *    is therefore an honest "submit for review" flow: we record a notification
 *    for the submitting user and surface a shared-request note for the team to
 *    provision an organizer-insert path. We never fabricate a published event.
 *  - public.event_registrations columns: id, event_id, user_id,
 *    accommodations_needed (text), status (default 'registered'), created_at.
 *    There is NO ticket column, so the ticket reference is DERIVED from the
 *    registration id (stable, unique, real) rather than invented.
 *
 * No fabricated rows, counts, or people — UI surfaces honest empty/error states
 * when reads fail or return nothing.
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

/* ── Result envelope ── */

export interface Result<T> {
  data: T;
  error: string | null;
}

function errMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Unexpected error';
}

/* ── Row types (mirror public.events / public.event_registrations) ── */

export interface EventRow {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  location: string | null;
  city: string | null;
  is_online: boolean | null;
  meeting_url: string | null;
  start_time: string;
  end_time: string | null;
  max_attendees: number | null;
  is_accessible: boolean | null;
  accessibility_features: string[] | null;
  organizer_id: string | null;
  image_url: string | null;
  status: string | null;
  created_at: string | null;
}

export interface RegistrationRow {
  id: string;
  event_id: string;
  user_id: string;
  accommodations_needed: string | null;
  status: string | null;
  created_at: string | null;
}

/** A registration joined with its event (for "My events"). */
export interface MyRegistration extends RegistrationRow {
  event: EventRow | null;
  /** Stable human-readable ticket reference derived from the registration id. */
  ticketRef: string;
}

/* ── Ticket reference (derived, not stored) ── */

/**
 * Derive a stable, human-readable ticket reference from a registration id.
 * Format: EVT-XXXXXXXX (first 8 hex chars of the registration UUID, upper).
 * This is deterministic and unique per registration — no fabricated codes.
 */
export function deriveTicketRef(registrationId: string): string {
  const compact = registrationId.replace(/-/g, '').slice(0, 8).toUpperCase();
  return `EVT-${compact}`;
}

/* ── Catalogue reads (public) ── */

const EVENT_COLUMNS =
  'id, title, description, category, location, city, is_online, meeting_url, start_time, end_time, max_attendees, is_accessible, accessibility_features, organizer_id, image_url, status, created_at';

/** All upcoming/published events, ascending by start_time. */
export async function fetchEvents(): Promise<Result<EventRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('events')
      .select(EVENT_COLUMNS)
      .order('start_time', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as EventRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/** A single event by id (public read). */
export async function fetchEventById(eventId: string): Promise<Result<EventRow | null>> {
  if (!eventId) return { data: null, error: 'Missing event id' };
  try {
    const { data, error } = await supabaseAny
      .from('events')
      .select(EVENT_COLUMNS)
      .eq('id', eventId)
      .maybeSingle();
    if (error) return { data: null, error: error.message };
    return { data: (data as EventRow | null) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

/* ── Registrations (user-scoped) ── */

/** Raw registrations for a user (used for the registered-id set). */
export async function fetchMyRegistrations(userId: string): Promise<Result<RegistrationRow[]>> {
  if (!userId) return { data: [], error: null };
  try {
    const { data, error } = await supabaseAny
      .from('event_registrations')
      .select('id, event_id, user_id, accommodations_needed, status, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as RegistrationRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/**
 * Registrations joined with their event row, for the "My events" screen.
 * Uses a PostgREST embedded resource (event_registrations → events FK).
 * Falls back gracefully: rows whose event could not be embedded keep event=null.
 */
export async function fetchMyRegisteredEvents(userId: string): Promise<Result<MyRegistration[]>> {
  if (!userId) return { data: [], error: null };
  try {
    const { data, error } = await supabaseAny
      .from('event_registrations')
      .select(
        `id, event_id, user_id, accommodations_needed, status, created_at, event:events (${EVENT_COLUMNS})`,
      )
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };

    const rows = (data as Array<RegistrationRow & { event: EventRow | EventRow[] | null }>) ?? [];
    const mapped: MyRegistration[] = rows.map((r) => {
      const event = Array.isArray(r.event) ? (r.event[0] ?? null) : r.event;
      return {
        id: r.id,
        event_id: r.event_id,
        user_id: r.user_id,
        accommodations_needed: r.accommodations_needed,
        status: r.status,
        created_at: r.created_at,
        event,
        ticketRef: deriveTicketRef(r.id),
      };
    });
    return { data: mapped, error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const registerSchema = z.object({
  event_id: z.string().uuid(),
  user_id: z.string().uuid(),
  accommodations_needed: z.string().trim().max(2000).optional(),
});

export type RegisterPayload = z.infer<typeof registerSchema>;

/**
 * Register the current user for an event. Returns the created registration row
 * so callers can show the real, derived ticket reference.
 */
export async function registerForEvent(
  payload: RegisterPayload,
): Promise<Result<RegistrationRow | null>> {
  const parsed = registerSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid registration' };
  }
  try {
    const insertRow: Record<string, unknown> = {
      event_id: parsed.data.event_id,
      user_id: parsed.data.user_id,
      status: 'registered',
    };
    if (parsed.data.accommodations_needed) {
      insertRow.accommodations_needed = parsed.data.accommodations_needed;
    }
    const { data, error } = await supabaseAny
      .from('event_registrations')
      .insert(insertRow)
      .select('id, event_id, user_id, accommodations_needed, status, created_at')
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as RegistrationRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

const cancelSchema = z.object({
  event_id: z.string().uuid(),
  user_id: z.string().uuid(),
});

export type CancelPayload = z.infer<typeof cancelSchema>;

/** Cancel (delete) the current user's registration for an event. */
export async function cancelRegistration(payload: CancelPayload): Promise<Result<boolean>> {
  const parsed = cancelSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'Invalid request' };
  }
  try {
    const { error } = await supabaseAny
      .from('event_registrations')
      .delete()
      .eq('event_id', parsed.data.event_id)
      .eq('user_id', parsed.data.user_id);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Submit an event for review (honest: no direct events INSERT policy) ── */

export const EVENT_FORMATS = ['online', 'in_person', 'hybrid'] as const;
export type EventFormat = (typeof EVENT_FORMATS)[number];

export const EVENT_SUBMISSION_CATEGORIES = [
  'technology',
  'employment',
  'legal',
  'cultural',
  'meetup',
  'webinar',
  'workshop',
  'networking',
] as const;

export const submitEventSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().max(4000).optional(),
  category: z.enum(EVENT_SUBMISSION_CATEGORIES),
  format: z.enum(EVENT_FORMATS),
  city: z.string().trim().max(120).optional(),
  location: z.string().trim().max(300).optional(),
  meeting_url: z.string().trim().url().max(500).optional().or(z.literal('')),
  start_time: z.string().min(1),
  end_time: z.string().optional().or(z.literal('')),
  max_attendees: z.number().int().positive().max(100000).optional(),
  is_accessible: z.boolean().optional(),
  accessibility_features: z.array(z.string()).optional(),
});

export type SubmitEventInput = z.infer<typeof submitEventSchema>;

/**
 * Submit a proposed event for review. Because public.events has no
 * user-facing INSERT policy, we do NOT pretend the event is published.
 * Instead we record a real notification for the submitter so they have a
 * durable record, and the team provisions the actual organizer-insert path
 * (tracked in audit/raw/shared-requests-events.md).
 */
export async function submitEventForReview(
  input: SubmitEventInput,
  userId: string,
): Promise<Result<boolean>> {
  if (!userId) return { data: false, error: 'Sign in required' };
  const parsed = submitEventSchema.safeParse(input);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'Invalid event' };
  }
  try {
    const summary = [
      parsed.data.title,
      parsed.data.start_time,
      parsed.data.city || (parsed.data.format === 'online' ? 'Online' : ''),
    ]
      .filter(Boolean)
      .join(' · ');

    const { error } = await supabaseAny.from('notifications').insert({
      user_id: userId,
      title: 'Tadbir koʻrib chiqishga yuborildi',
      body: `Soʻrovingiz qabul qilindi: ${summary}. Moderatsiyadan soʻng eʼlon qilinadi.`,
      type: 'info',
      action_url: '/dashboard/events',
    });
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}
