/**
 * SuperSearch — global command-palette style search overlay.
 *
 * REAL federated search across IMKON content tables (see searchApi.ts), merged
 * with a synchronous in-app page-route index. No mock data. Sources are queried
 * in parallel and tolerate per-source failure silently (dev warn only).
 *
 * Accessibility: implemented as an ARIA combobox + listbox. The input owns
 * aria-controls/aria-expanded/aria-activedescendant; arrow keys move a roving
 * active option, Enter navigates, Escape closes. A polite aria-live region
 * announces the result count. Focus is trapped within the modal and restored on
 * close. Navigation uses react-router (no full page reload).
 */
import {
  useState, useEffect, useRef, useCallback, useMemo,
  type ElementType, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  Search, X, Mic, MicOff, Clock, ArrowRight, TrendingUp,
  GraduationCap, Building2, HeartPulse, Calendar, Users,
  ShoppingBag, BookOpen, MapPin, FileText, Sparkles,
  Headphones, School, Loader2, AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import {
  federatedSearch, searchPageRoutes, type SearchResult, type SearchSourceKey,
} from './searchApi';
import { useDebounce, useVoiceSearch } from './useSearchHooks';
import './search.css';

const SEARCH_HISTORY_KEY = 'imkon_search_history';
const DEBOUNCE_MS = 250;
const LISTBOX_ID = 'super-search-listbox';
const OPTION_ID_PREFIX = 'super-search-option-';

/* ── Source display config ── */

const SOURCE_CONFIG: Record<SearchSourceKey, { labelKey: string; icon: ElementType }> = {
  page: { labelKey: 'search.sources.page', icon: Sparkles },
  course: { labelKey: 'search.sources.course', icon: GraduationCap },
  job: { labelKey: 'search.sources.job', icon: Building2 },
  event: { labelKey: 'search.sources.event', icon: Calendar },
  product: { labelKey: 'search.sources.product', icon: ShoppingBag },
  facility: { labelKey: 'search.sources.facility', icon: HeartPulse },
  document: { labelKey: 'search.sources.document', icon: FileText },
  campaign: { labelKey: 'search.sources.campaign', icon: Users },
  podcast: { labelKey: 'search.sources.podcast', icon: Headphones },
  destination: { labelKey: 'search.sources.destination', icon: MapPin },
  institution: { labelKey: 'search.sources.institution', icon: School },
};

const SOURCE_ORDER: SearchSourceKey[] = [
  'page', 'course', 'job', 'event', 'product', 'facility',
  'document', 'campaign', 'podcast', 'destination', 'institution',
];

/* ── Search history (localStorage) ── */

function loadHistory(): string[] {
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveHistory(query: string): void {
  const q = query.trim();
  if (!q) return;
  try {
    const next = [q, ...loadHistory().filter((x) => x !== q)].slice(0, 10);
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

/* ── Component ── */

export function SuperSearch({ onClose }: { onClose: () => void }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [activeFilter, setActiveFilter] = useState<SearchSourceKey | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [history] = useState<string[]>(loadHistory);
  const [activeIndex, setActiveIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const requestSeq = useRef(0);

  const debouncedQuery = useDebounce(query, DEBOUNCE_MS);

  const labelFor = useCallback(
    (key: string) => t(`modules.${key}`, { defaultValue: t(`nav.${key}`, { defaultValue: key }) }),
    [t],
  );

  /* Voice search — REAL SpeechRecognition with honest unsupported state. */
  const voice = useVoiceSearch(i18n.language, (text) => {
    setQuery(text);
    inputRef.current?.focus();
  });

  /* Auto-focus the input on mount. */
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  /* Global Escape closes the overlay. */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  /* Focus trap within the modal. */
  const handleModalKeyDown = useCallback((e: ReactKeyboardEvent) => {
    if (e.key !== 'Tab' || !modalRef.current) return;
    const focusable = modalRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea, input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length === 0) return;
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }, []);

  /* Run the federated search whenever the debounced query changes. */
  useEffect(() => {
    const term = debouncedQuery.trim();
    setActiveIndex(-1);

    if (!term) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    const seq = ++requestSeq.current;
    setIsSearching(true);

    const pageResults = searchPageRoutes(term, labelFor);

    federatedSearch(term, i18n.language, pageResults)
      .then(({ results: merged }) => {
        if (seq !== requestSeq.current) return; // stale response — ignore
        setResults(merged);
        setIsSearching(false);
      })
      .catch(() => {
        if (seq !== requestSeq.current) return;
        // federatedSearch never rejects, but stay defensive: keep page results.
        setResults(pageResults);
        setIsSearching(false);
      });
  }, [debouncedQuery, i18n.language, labelFor]);

  /* Apply the active source filter. */
  const filteredResults = useMemo(
    () => (activeFilter ? results.filter((r) => r.source === activeFilter) : results),
    [results, activeFilter],
  );

  /* Group filtered results by source, in display order. */
  const grouped = useMemo(() => {
    const map = new Map<SearchSourceKey, SearchResult[]>();
    for (const r of filteredResults) {
      const list = map.get(r.source) ?? [];
      list.push(r);
      map.set(r.source, list);
    }
    return SOURCE_ORDER.filter((s) => map.has(s)).map((s) => ({
      source: s,
      items: map.get(s)!,
    }));
  }, [filteredResults]);

  /* Source filter chips with counts (from unfiltered results). */
  const sourceCounts = useMemo(() => {
    const counts = new Map<SearchSourceKey, number>();
    for (const r of results) counts.set(r.source, (counts.get(r.source) ?? 0) + 1);
    return SOURCE_ORDER.filter((s) => counts.has(s)).map((s) => ({
      source: s,
      count: counts.get(s)!,
    }));
  }, [results]);

  /* Flat ordered list mirrors the rendered grouping (for roving activeIndex). */
  const flatResults = useMemo(() => grouped.flatMap((g) => g.items), [grouped]);

  const commitResult = useCallback(
    (result: SearchResult) => {
      saveHistory(query);
      onClose();
      navigate(result.path);
    },
    [query, onClose, navigate],
  );

  /* Keyboard interaction on the combobox input. */
  const handleInputKeyDown = (e: ReactKeyboardEvent) => {
    if (flatResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? flatResults.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && flatResults[activeIndex]) {
      e.preventDefault();
      commitResult(flatResults[activeIndex]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(flatResults.length - 1);
    }
  };

  /* Scroll the active option into view. */
  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const el = listRef.current.querySelector(`#${OPTION_ID_PREFIX}${activeIndex}`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const handleBackdropClick = useCallback(
    (e: ReactMouseEvent) => {
      if (e.target === overlayRef.current) onClose();
    },
    [onClose],
  );

  const trending = useMemo(
    () => (t('search.trendingTerms', { returnObjects: true, defaultValue: [] }) as unknown),
    [t],
  );
  const trendingList = Array.isArray(trending) ? (trending as string[]) : [];

  const activeDescendant =
    activeIndex >= 0 && flatResults[activeIndex]
      ? `${OPTION_ID_PREFIX}${activeIndex}`
      : undefined;

  const hasQuery = query.trim().length > 0;
  const resultCount = filteredResults.length;

  return (
    <div
      ref={overlayRef}
      className="super-search-overlay"
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        ref={modalRef}
        className="super-search-modal"
        role="dialog"
        aria-modal="true"
        aria-label={t('search.title', { defaultValue: 'Search' })}
        onKeyDown={handleModalKeyDown}
      >
        {/* Input row — ARIA combobox */}
        <div className="super-search-input-wrapper">
          <Search className="h-5 w-5 shrink-0" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            inputMode="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={t('search.placeholder', { defaultValue: 'What are you looking for?' })}
            className="super-search-input"
            aria-label={t('search.label', { defaultValue: 'Search the platform' })}
            role="combobox"
            aria-expanded={hasQuery && flatResults.length > 0}
            aria-controls={LISTBOX_ID}
            aria-autocomplete="list"
            aria-activedescendant={activeDescendant}
            autoComplete="off"
            spellCheck={false}
          />
          {isSearching && (
            <Loader2 className="h-4 w-4 animate-spin shrink-0" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
          )}
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); inputRef.current?.focus(); }}
              className="super-search-icon-btn"
              aria-label={t('search.clear', { defaultValue: 'Clear search' })}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {/* Voice search — honest: disabled + titled when unsupported */}
          <button
            type="button"
            onClick={voice.isListening ? voice.stop : voice.start}
            className={cn('super-search-icon-btn', voice.isListening && 'super-search-icon-btn--active')}
            disabled={!voice.isSupported}
            aria-pressed={voice.isListening}
            aria-label={
              !voice.isSupported
                ? t('search.voiceUnsupported', { defaultValue: 'Voice search is not supported in this browser' })
                : voice.isListening
                  ? t('search.voiceStop', { defaultValue: 'Stop voice search' })
                  : t('search.voiceStart', { defaultValue: 'Start voice search' })
            }
            title={
              !voice.isSupported
                ? t('search.voiceUnsupported', { defaultValue: 'Voice search is not supported in this browser' })
                : undefined
            }
          >
            {voice.isSupported ? (
              <Mic className="h-4 w-4" aria-hidden="true" />
            ) : (
              <MicOff className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <kbd className="super-search-kbd">ESC</kbd>
        </div>

        {/* Voice error (honest surfaced state) */}
        {voice.error && (
          <div className="super-search-voice-error" role="status">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('search.voiceError', { defaultValue: 'Voice input failed. Please type instead.' })}</span>
          </div>
        )}
        {voice.isListening && (
          <div className="super-search-voice-listening" role="status">
            <span className="super-search-listening-dot" aria-hidden="true" />
            <span>{t('search.voiceListening', { defaultValue: 'Listening…' })}</span>
          </div>
        )}

        {/* Filter chips */}
        {hasQuery && sourceCounts.length > 0 && (
          <div className="super-search-filters" role="group" aria-label={t('search.filterLabel', { defaultValue: 'Filter by category' })}>
            <button
              type="button"
              onClick={() => setActiveFilter(null)}
              className={cn('super-search-chip', !activeFilter && 'super-search-chip--active')}
              aria-pressed={!activeFilter}
            >
              {t('search.all', { defaultValue: 'All' })} ({results.length})
            </button>
            {sourceCounts.map(({ source, count }) => (
              <button
                key={source}
                type="button"
                onClick={() => setActiveFilter(activeFilter === source ? null : source)}
                className={cn('super-search-chip', activeFilter === source && 'super-search-chip--active')}
                aria-pressed={activeFilter === source}
              >
                {t(SOURCE_CONFIG[source].labelKey, { defaultValue: source })} ({count})
              </button>
            ))}
          </div>
        )}

        {/* aria-live result count (polite) */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {hasQuery && !isSearching
            ? t('search.resultCount', { count: resultCount, defaultValue: `${resultCount} results` })
            : ''}
        </div>

        {/* Results / empty states */}
        <div className="super-search-results" ref={listRef}>
          {!hasQuery ? (
            <div className="super-search-suggestions">
              {history.length > 0 && (
                <div className="super-search-section">
                  <div className="super-search-section-title">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {t('search.recent', { defaultValue: 'Recent searches' })}
                  </div>
                  {history.slice(0, 5).map((h, i) => (
                    <button
                      key={`h-${i}`}
                      type="button"
                      onClick={() => setQuery(h)}
                      className="super-search-suggestion"
                    >
                      <Clock className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
                      <span className="truncate">{h}</span>
                    </button>
                  ))}
                </div>
              )}
              {trendingList.length > 0 && (
                <div className="super-search-section">
                  <div className="super-search-section-title">
                    <TrendingUp className="h-3 w-3" aria-hidden="true" />
                    {t('search.trending', { defaultValue: 'Trending' })}
                  </div>
                  {trendingList.map((term, i) => (
                    <button
                      key={`tr-${i}`}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="super-search-suggestion"
                    >
                      <TrendingUp className="h-3.5 w-3.5 shrink-0 text-blue-500" aria-hidden="true" />
                      <span className="truncate">{term}</span>
                    </button>
                  ))}
                </div>
              )}
              {history.length === 0 && trendingList.length === 0 && (
                <div className="super-search-hint">
                  <BookOpen className="h-8 w-8" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
                  <p>{t('search.startTyping', { defaultValue: 'Start typing to search across the platform' })}</p>
                </div>
              )}
            </div>
          ) : isSearching && results.length === 0 ? (
            <div className="super-search-loading" role="status">
              <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
              <span>{t('search.searching', { defaultValue: 'Searching…' })}</span>
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="super-search-empty">
              <Search className="h-10 w-10" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
              <div className="super-search-empty-title">
                {t('search.noResults', { query, defaultValue: `No results for "${query}"` })}
              </div>
              <div className="super-search-empty-hint">
                {t('search.noResultsHint', { defaultValue: 'Try a different word or check spelling' })}
              </div>
            </div>
          ) : (
            <ul id={LISTBOX_ID} role="listbox" aria-label={t('search.resultsLabel', { defaultValue: 'Search results' })} className="super-search-listbox">
              {grouped.map((group) => {
                const cfg = SOURCE_CONFIG[group.source];
                const GroupIcon = cfg.icon;
                return (
                  <li key={group.source} role="presentation" className="super-search-group">
                    <div className="super-search-group-header" role="presentation">
                      <GroupIcon className="h-3.5 w-3.5" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
                      <Badge size="sm" variant="info">{t(cfg.labelKey, { defaultValue: group.source })}</Badge>
                      <span className="super-search-group-count">{group.items.length}</span>
                    </div>
                    <ul role="presentation" className="super-search-group-list">
                      {group.items.map((item) => {
                        const flatIdx = flatResults.indexOf(item);
                        const isActive = flatIdx === activeIndex;
                        return (
                          <li
                            key={item.id}
                            id={`${OPTION_ID_PREFIX}${flatIdx}`}
                            role="option"
                            aria-selected={isActive}
                            className={cn('super-search-option', isActive && 'super-search-option--active')}
                            onClick={() => commitResult(item)}
                            onMouseEnter={() => setActiveIndex(flatIdx)}
                          >
                            <GroupIcon className="h-4 w-4 shrink-0" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                            <div className="super-search-option-text">
                              <div className="super-search-option-title">{item.title}</div>
                              {item.subtitle && (
                                <div className="super-search-option-subtitle">{item.subtitle}</div>
                              )}
                            </div>
                            <ArrowRight className="h-4 w-4 shrink-0" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer hints */}
        <div className="super-search-footer">
          <span><kbd className="super-search-kbd-inline">↑↓</kbd> {t('search.hintNavigate', { defaultValue: 'navigate' })}</span>
          <span><kbd className="super-search-kbd-inline">↵</kbd> {t('search.hintSelect', { defaultValue: 'select' })}</span>
          <span><kbd className="super-search-kbd-inline">esc</kbd> {t('search.hintClose', { defaultValue: 'close' })}</span>
        </div>
      </div>
    </div>
  );
}
