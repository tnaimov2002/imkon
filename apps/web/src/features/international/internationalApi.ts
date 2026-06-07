/**
 * internationalApi.ts — Data access for the International feature.
 *
 * The Travel Assistance form submits through the deployed RPC
 * `submit_assistance_request(p_type, p_description, p_location)` which inserts
 * into social_support.assistance_requests (request_type = 'international_travel')
 * scoped to the caller's identity. RLS on that table is real:
 *   - assistance_own: the requester has full access to their own rows.
 *   - assistance_volunteer_read: matched volunteers may read to fulfil.
 * The RPC is SECURITY DEFINER and resolves the internal user via auth.uid(); it
 * RAISEs if the caller is unauthenticated / has no identity row.
 *
 * No fabricated data: there is no partners table, so partner content is labelled
 * illustrative in the UI rather than presented as live metrics.
 */
import { supabaseAny } from '@/lib/supabase';

export const TRAVEL_REQUEST_TYPE = 'international_travel';

export interface AssistanceResult {
  status: string;
  requestId: string | null;
}

function msg(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const m = (error as { message?: unknown }).message;
    if (typeof m === 'string' && m) return m;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

export interface SubmitTravelInput {
  /** Free-text description (destination, dates, needed services, notes). */
  description: string;
  /** Optional location string (destination country / address). */
  location?: string | undefined;
}

/**
 * Submit a real international-travel assistance request via the deployed RPC.
 * Returns the honest server result. Throws with a normalized message on failure
 * so the caller can surface an accurate error (never a fake success).
 */
export async function submitTravelAssistance(
  input: SubmitTravelInput,
): Promise<AssistanceResult> {
  const { data, error } = await supabaseAny.rpc('submit_assistance_request', {
    p_type: TRAVEL_REQUEST_TYPE,
    p_description: input.description,
    p_location: input.location ?? null,
  });
  if (error) throw new Error(msg(error, 'Failed to submit request'));

  const payload = (data ?? {}) as { status?: unknown; request_id?: unknown };
  const status = typeof payload.status === 'string' ? payload.status : 'submitted';
  const requestId = typeof payload.request_id === 'string' ? payload.request_id : null;
  return { status, requestId };
}
