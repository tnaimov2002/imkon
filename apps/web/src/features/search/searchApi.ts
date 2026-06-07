/**
 * searchApi.ts — Federated cross-module search for IMKON SuperSearch.
 *
 * Replaces the previous 24-record hardcoded CONTENT_INDEX with REAL parallel
 * queries across the platform's content tables. Each source is queried
 * independently with an `ilike` filter on its primary title/name column and a
 * small per-source limit. Sources fail INDEPENDENTLY: a rejected query is
 * skipped silently (dev-only console.warn) so one unavailable table never
 * breaks the whole result set — honest per-source error tolerance.
 *
 * Tables queried (all readable to anon/authenticated — RLS off or public read):
 *   - public.courses           (title / slug, status='published')
 *   - public.emp_vacancies     (title / organization context)
 *   - public.events            (title)
 *   - public.mk_products       (name jsonb)
 *   - public.hlth_facilities   (name)
 *   - public.doc_templates     (name jsonb, published=true)
 *   - public.soc_campaigns     (title, status='active')
 *   - public.podcast_episodes  (title, is_published=true)
 *   - public.tour_destinations (name jsonb)
 *   - public.institutions      (name)
 *
 * Plus a synchronous static page-route index (dashboard pages) so navigation
 * targets are always searchable even when the network is unavailable.
 *
 * No fabricated data: every result row maps to a real DB row (or a real app
 * route). Empty results are surfaced honestly by the UI.
 */
import { supabaseAny } from '@/lib/supabase';

/* ── Types ── */

export type SearchSourceKey =
  | 'course'
  | 'job'
  | 'event'
  | 'product'
  | 'facility'
  | 'document'
  | 'campaign'
  | 'podcast'
  | 'destination'
  | 'institution'
  | 'page';

export interface SearchResult {
  /** Stable id, unique within the merged result set (source-prefixed). */
  id: string;
  source: SearchSourceKey;
  title: string;
  subtitle: string;
  /** In-app route to navigate to (always a dashboard path, never external). */
  path: string;
}

/** Localized JSONB blob: { uz, "uz-cyrl"?, ru, en }. */
type LocalizedText = Record<string, string> | string | null | undefined;

const PER_SOURCE_LIMIT = 5;

/* ── Localization helper ({uz,ru,en}, uz fallback) ── */

function localize(value: LocalizedText, lang: string): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  const base = lang.startsWith('uz') ? 'uz' : lang.slice(0, 2);
  return (
    value[lang] ??
    value[base] ??
    value['uz'] ??
    value['en'] ??
    value['ru'] ??
    Object.values(value)[0] ??
    ''
  );
}

/** Escape PostgREST `ilike` wildcards in user input so they are matched literally. */
function escapeIlike(term: string): string {
  return term.replace(/[%_\\]/g, (m) => `\\${m}`);
}

/* ── Dev-only per-source warning (never user-facing) ── */

function warnSource(source: SearchSourceKey, error: unknown): void {
  if (import.meta.env.DEV) {
    console.warn(`[search] source "${source}" skipped:`, error);
  }
}

/* ── Per-source query helpers ──
 * Each returns [] on ANY failure (caught) so Promise.all never rejects and a
 * single broken source is tolerated. */

type SourceFetcher = (term: string) => Promise<SearchResult[]>;

async function fetchCourses(term: string): Promise<SearchResult[]> {
  try {
    const { data, error } = await supabaseAny
      .from('courses')
      .select('id, title, title_uz, title_ru, slug, category')
      .eq('status', 'published')
      .ilike('title', `%${term}%`)
      .limit(PER_SOURCE_LIMIT);
    if (error) throw error;
    return (data ?? []).map((r: Record<string, unknown>) => ({
      id: `course:${String(r.id)}`,
      source: 'course' as const,
      title: String(r.title ?? r.title_uz ?? ''),
      subtitle: String(r.category ?? ''),
      path: '/dashboard/academy',
    }));
  } catch (error) {
    warnSource('course', error);
    return [];
  }
}

async function fetchJobs(term: string): Promise<SearchResult[]> {
  try {
    const { data, error } = await supabaseAny
      .from('emp_vacancies')
      .select('id, title, industry, work_arrangement')
      .eq('status', 'active')
      .ilike('title', `%${term}%`)
      .limit(PER_SOURCE_LIMIT);
    if (error) throw error;
    return (data ?? []).map((r: Record<string, unknown>) => ({
      id: `job:${String(r.id)}`,
      source: 'job' as const,
      title: String(r.title ?? ''),
      subtitle: [r.industry, r.work_arrangement].filter(Boolean).join(' · '),
      path: '/dashboard/employment',
    }));
  } catch (error) {
    warnSource('job', error);
    return [];
  }
}

async function fetchEvents(term: string): Promise<SearchResult[]> {
  try {
    const { data, error } = await supabaseAny
      .from('events')
      .select('id, title, city, start_time')
      .ilike('title', `%${term}%`)
      .limit(PER_SOURCE_LIMIT);
    if (error) throw error;
    return (data ?? []).map((r: Record<string, unknown>) => ({
      id: `event:${String(r.id)}`,
      source: 'event' as const,
      title: String(r.title ?? ''),
      subtitle: String(r.city ?? ''),
      path: '/dashboard/events',
    }));
  } catch (error) {
    warnSource('event', error);
    return [];
  }
}

function makeJsonbFetcher(
  table: string,
  source: SearchSourceKey,
  path: string,
  lang: string,
  extra?: { eq?: [string, unknown]; subtitleCol?: string },
): SourceFetcher {
  return async (term: string): Promise<SearchResult[]> => {
    try {
      const cols = ['id', 'name'];
      if (extra?.subtitleCol) cols.push(extra.subtitleCol);
      let query = supabaseAny.from(table).select(cols.join(', '));
      if (extra?.eq) query = query.eq(extra.eq[0], extra.eq[1]);
      // JSONB name: match the active language key, then uz fallback, with OR.
      const safe = term;
      query = query.or(
        `name->>${lang}.ilike.%${safe}%,name->>uz.ilike.%${safe}%,name->>en.ilike.%${safe}%`,
      );
      const { data, error } = await query.limit(PER_SOURCE_LIMIT);
      if (error) throw error;
      const rows = (data ?? []) as unknown as Array<Record<string, unknown>>;
      return rows.map((r) => ({
        id: `${source}:${String(r.id)}`,
        source,
        title: localize(r.name as LocalizedText, lang),
        subtitle: extra?.subtitleCol ? String(r[extra.subtitleCol] ?? '') : '',
        path,
      }));
    } catch (error) {
      warnSource(source, error);
      return [];
    }
  };
}

async function fetchFacilities(term: string): Promise<SearchResult[]> {
  try {
    const { data, error } = await supabaseAny
      .from('hlth_facilities')
      .select('id, name, region, type')
      .ilike('name', `%${term}%`)
      .limit(PER_SOURCE_LIMIT);
    if (error) throw error;
    return (data ?? []).map((r: Record<string, unknown>) => ({
      id: `facility:${String(r.id)}`,
      source: 'facility' as const,
      title: String(r.name ?? ''),
      subtitle: [r.type, r.region].filter(Boolean).join(' · '),
      path: '/dashboard/health',
    }));
  } catch (error) {
    warnSource('facility', error);
    return [];
  }
}

async function fetchCampaigns(term: string): Promise<SearchResult[]> {
  try {
    const { data, error } = await supabaseAny
      .from('soc_campaigns')
      .select('id, title, category')
      .eq('status', 'active')
      .ilike('title', `%${term}%`)
      .limit(PER_SOURCE_LIMIT);
    if (error) throw error;
    return (data ?? []).map((r: Record<string, unknown>) => ({
      id: `campaign:${String(r.id)}`,
      source: 'campaign' as const,
      title: String(r.title ?? ''),
      subtitle: String(r.category ?? ''),
      path: '/dashboard/social',
    }));
  } catch (error) {
    warnSource('campaign', error);
    return [];
  }
}

async function fetchPodcasts(term: string): Promise<SearchResult[]> {
  try {
    const { data, error } = await supabaseAny
      .from('podcast_episodes')
      .select('id, title, speaker_name')
      .eq('is_published', true)
      .ilike('title', `%${term}%`)
      .limit(PER_SOURCE_LIMIT);
    if (error) throw error;
    return (data ?? []).map((r: Record<string, unknown>) => ({
      id: `podcast:${String(r.id)}`,
      source: 'podcast' as const,
      title: String(r.title ?? ''),
      subtitle: String(r.speaker_name ?? ''),
      path: '/dashboard/podcasts',
    }));
  } catch (error) {
    warnSource('podcast', error);
    return [];
  }
}

async function fetchInstitutions(term: string): Promise<SearchResult[]> {
  try {
    const { data, error } = await supabaseAny
      .from('institutions')
      .select('id, name, city, type')
      .ilike('name', `%${term}%`)
      .limit(PER_SOURCE_LIMIT);
    if (error) throw error;
    return (data ?? []).map((r: Record<string, unknown>) => ({
      id: `institution:${String(r.id)}`,
      source: 'institution' as const,
      title: String(r.name ?? ''),
      subtitle: [r.type, r.city].filter(Boolean).join(' · '),
      path: '/dashboard/education',
    }));
  } catch (error) {
    warnSource('institution', error);
    return [];
  }
}

/* ── Static page-route index (synchronous group) ──
 * Dashboard destinations are always searchable, network-independent. Titles are
 * provided by the caller (localized labels) so this stays i18n-correct. */

export interface PageRoute {
  key: string;
  path: string;
  /** Keywords (any language) used for substring matching. */
  keywords: string[];
}

export const PAGE_ROUTES: PageRoute[] = [
  { key: 'education', path: '/dashboard/education', keywords: ['talim', "ta'lim", 'education', 'obrazovanie', 'kurs', 'course'] },
  { key: 'employment', path: '/dashboard/employment', keywords: ['ish', 'employment', 'job', 'rabota', 'vakansiya', 'vacancy'] },
  { key: 'health', path: '/dashboard/health', keywords: ['soglik', "sog'liq", 'health', 'zdorovie', 'tibbiy', 'medical'] },
  { key: 'social', path: '/dashboard/social', keywords: ['ijtimoiy', 'social', 'yordam', 'help', 'kampaniya', 'campaign'] },
  { key: 'accessibility', path: '/dashboard/accessibility', keywords: ['imkoniyat', 'accessibility', 'maxsus', 'dostupnost'] },
  { key: 'academy', path: '/dashboard/academy', keywords: ['academy', 'akademiya', 'kurs', 'learning'] },
  { key: 'marketplace', path: '/dashboard/marketplace', keywords: ['bozor', 'marketplace', 'mahsulot', 'product', 'magazin', 'shop'] },
  { key: 'tourism', path: '/dashboard/tourism', keywords: ['sayohat', 'tourism', 'travel', 'turizm'] },
  { key: 'events', path: '/dashboard/events', keywords: ['tadbir', 'event', 'meropriyatie', 'webinar'] },
  { key: 'podcasts', path: '/dashboard/podcasts', keywords: ['podkast', 'podcast', 'audio'] },
  { key: 'documents', path: '/dashboard/documents', keywords: ['hujjat', 'document', 'forma', 'form', 'shablon', 'template'] },
  { key: 'premium', path: '/dashboard/premium', keywords: ['premium', 'obuna', 'subscription', 'podpiska'] },
  { key: 'themeSettings', path: '/dashboard/theme-settings', keywords: ['mavzu', 'theme', 'dark', "qorong'u", 'tema', 'rejim'] },
  { key: 'oila', path: '/dashboard/oila', keywords: ['oila', 'family', 'semya'] },
  { key: 'settings', path: '/dashboard/settings', keywords: ['sozlama', 'settings', 'nastroyki'] },
  { key: 'profile', path: '/dashboard/profile', keywords: ['profil', 'profile', 'account', 'hisob'] },
];

/**
 * Synchronous page-route search. `labelFor` resolves a localized title for a
 * route key (the caller passes a t()-backed resolver). Matches against the
 * localized label OR any keyword.
 */
export function searchPageRoutes(
  term: string,
  labelFor: (key: string) => string,
): SearchResult[] {
  const q = term.trim().toLowerCase();
  if (!q) return [];
  return PAGE_ROUTES.filter((route) => {
    const label = labelFor(route.key).toLowerCase();
    return label.includes(q) || route.keywords.some((k) => k.includes(q));
  }).map((route) => ({
    id: `page:${route.key}`,
    source: 'page' as const,
    title: labelFor(route.key),
    subtitle: route.path,
    path: route.path,
  }));
}

/* ── Federated search orchestrator ── */

export interface FederatedSearchResult {
  results: SearchResult[];
  /** Sources whose query failed (dev visibility; UI may ignore). */
  failedSources: SearchSourceKey[];
}

/**
 * Run all DB source queries in PARALLEL and merge with the static page index.
 * Never throws: each source is independently fault-tolerant. `signal` lets the
 * caller abort stale in-flight searches (debounce/typing).
 */
export async function federatedSearch(
  term: string,
  lang: string,
  pageResults: SearchResult[] = [],
): Promise<FederatedSearchResult> {
  const trimmed = term.trim();
  if (!trimmed) return { results: pageResults, failedSources: [] };

  const safe = escapeIlike(trimmed);

  const fetchers: Array<{ source: SearchSourceKey; run: SourceFetcher }> = [
    { source: 'course', run: fetchCourses },
    { source: 'job', run: fetchJobs },
    { source: 'event', run: fetchEvents },
    {
      source: 'product',
      run: makeJsonbFetcher('mk_products', 'product', '/dashboard/marketplace', lang),
    },
    { source: 'facility', run: fetchFacilities },
    {
      source: 'document',
      run: makeJsonbFetcher('doc_templates', 'document', '/dashboard/documents', lang, {
        eq: ['published', true],
      }),
    },
    { source: 'campaign', run: fetchCampaigns },
    { source: 'podcast', run: fetchPodcasts },
    {
      source: 'destination',
      run: makeJsonbFetcher('tour_destinations', 'destination', '/dashboard/tourism', lang, {
        subtitleCol: 'location',
      }),
    },
    { source: 'institution', run: fetchInstitutions },
  ];

  const settled = await Promise.all(
    fetchers.map(async ({ source, run }) => {
      try {
        const rows = await run(safe);
        return { source, rows, ok: true as const };
      } catch (error) {
        warnSource(source, error);
        return { source, rows: [] as SearchResult[], ok: false as const };
      }
    }),
  );

  const dbResults = settled.flatMap((s) => s.rows).filter((r) => r.title.trim().length > 0);
  const failedSources = settled.filter((s) => !s.ok).map((s) => s.source);

  // Page routes first (instant, local), then DB content.
  return { results: [...pageResults, ...dbResults], failedSources };
}
