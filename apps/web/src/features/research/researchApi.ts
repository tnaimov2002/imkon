/**
 * IMKON Research Lab data layer.
 *
 * Reads are public (RLS: `research_projects` SELECT granted to the `public`
 * role with qual `true` — no auth required). Join/apply actions are recorded as
 * real, persisted personal notifications, which are the only research-adjacent
 * rows the schema and RLS allow an end user to create (`notifications` insert is
 * gated by with_check user_id = auth.uid()).
 *
 * Honesty notes (IMKON canon — no fabricated data/success):
 *  - There is no participants/applications table, so "join / apply" persists a
 *    notification and the UI surfaces an honest "the research team will contact
 *    you" message rather than fabricating enrolment or a participant count.
 *  - Publications and participation opportunities have no backing tables in the
 *    schema; surfaces show honest empty states. A `publication_url` /
 *    `findings_summary` column on research_projects is used where present.
 *    See audit/raw/shared-requests-research.md for the requested tables.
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

/* ── Row type (mirrors public.research_projects) ── */

export type ProjectStatus = 'recruiting' | 'active' | 'completed' | string;

export interface ProjectRow {
  id: string;
  title: string;
  description: string | null;
  lead_researcher: string | null;
  institution: string | null;
  status: ProjectStatus | null;
  ethics_approved: boolean | null;
  participation_criteria: string | null;
  findings_summary: string | null;
  publication_url: string | null;
  start_date: string | null;
  end_date: string | null;
  created_at: string | null;
}

/* ── Project reads (public) ── */

export async function fetchProjects(): Promise<Result<ProjectRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('research_projects')
      .select(
        'id, title, description, lead_researcher, institution, status, ethics_approved, participation_criteria, findings_summary, publication_url, start_date, end_date, created_at',
      )
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as ProjectRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/* ── Join / apply (persisted notification) ── */

const applySchema = z.object({
  user_id: z.string().uuid(),
  project_id: z.string().uuid(),
  /** Pre-built localized strings keep the service i18n-agnostic. */
  title: z.string().trim().min(1).max(160),
  body: z.string().trim().min(1).max(800),
});

export type ApplyPayload = z.infer<typeof applySchema>;

/**
 * Record an intent to participate in a research project as a real, persisted
 * personal notification (the project_id is embedded via action_url so staff can
 * correlate). The UI surfaces an honest "the research team will contact you"
 * message — no fabricated enrolment confirmation.
 */
export async function applyToProject(payload: ApplyPayload): Promise<Result<boolean>> {
  const parsed = applySchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  try {
    const { error } = await supabaseAny.from('notifications').insert({
      user_id: parsed.data.user_id,
      title: parsed.data.title,
      body: parsed.data.body,
      type: 'research_application',
      action_url: `/research?project=${parsed.data.project_id}`,
      is_read: false,
    });
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}
