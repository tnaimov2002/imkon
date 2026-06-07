import { useMemo, useState } from 'react';
import { ArrowLeft, Search, Volume2, Video, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Dialog } from '@/components/ui';
import { useSigns } from './useUslData';
import { useSpeechSynthesis } from './uslHooks';
import { localizedDescription } from './localized';
import { SIGN_CATEGORIES, type SignRow } from './uslApi';

interface Props {
  onBack: () => void;
}

export function SignDictionary({ onBack }: Props) {
  const { t, i18n } = useTranslation('usl-translator');
  const { data: signs, loading, error, refetch } = useSigns();
  const tts = useSpeechSynthesis();

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selected, setSelected] = useState<SignRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return signs.filter((s) => {
      const matchesCategory = !activeCategory || s.category === activeCategory;
      const matchesSearch =
        !q ||
        s.word.toLowerCase().includes(q) ||
        localizedDescription(s.description, i18n.language).toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [signs, search, activeCategory, i18n.language]);

  const categoryCount = (cat: string) => signs.filter((s) => s.category === cat).length;

  const speak = (word: string) => {
    if (tts.supported) tts.speak(word, i18n.language === 'ru' ? 'ru' : 'uz');
  };

  return (
    <div>
      <button className="usl-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="usl-screen-title">📖 {t('dictScreen.title')}</h1>
      <p className="usl-screen-sub">{t('dictScreen.subtitle')}</p>

      {/* Search */}
      <div className="usl-search">
        <Search size={16} className="usl-search-icon" aria-hidden="true" />
        <input
          type="search"
          className="usl-search-input"
          placeholder={t('dictScreen.searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label={t('dictScreen.searchLabel')}
        />
      </div>

      {/* Category filter */}
      <div className="usl-filter-row" role="group" aria-label={t('dictScreen.allCategories')}>
        <button
          type="button"
          className={`usl-filter-chip ${activeCategory === null ? 'is-active' : ''}`}
          onClick={() => setActiveCategory(null)}
          aria-pressed={activeCategory === null}
        >
          {t('dictScreen.allCategories')}
        </button>
        {SIGN_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`usl-filter-chip ${activeCategory === cat ? 'is-active' : ''}`}
            onClick={() => setActiveCategory(cat)}
            aria-pressed={activeCategory === cat}
          >
            {t(`categories.${cat}`)} ({categoryCount(cat)})
          </button>
        ))}
      </div>

      {/* States */}
      {loading && (
        <div className="usl-sign-grid" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="usl-sign-card usl-sign-card-skeleton" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="usl-state-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{t('common.error')}</span>
          <button type="button" className="usl-btn usl-btn-outline usl-btn-sm" onClick={() => void refetch()}>
            {t('common.retry')}
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <p className="usl-empty-text usl-state-empty">{t('dictScreen.noResults')}</p>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="usl-sign-grid" aria-live="polite">
          {filtered.map((s) => (
            <button
              key={s.id}
              type="button"
              className="usl-sign-card"
              onClick={() => setSelected(s)}
              aria-label={s.word}
            >
              <div className="usl-sign-emoji" aria-hidden="true">🤟</div>
              <div className="usl-sign-word">{s.word}</div>
              <span className="usl-badge usl-badge-green usl-mt-xs">
                {t(`categories.${s.category}`, { defaultValue: s.category })}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Detail dialog */}
      <Dialog
        isOpen={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.word ?? t('dictScreen.detailTitle')}
        size="md"
      >
        {selected && (
          <div className="usl-detail">
            {/* Media — honest pending placeholder (video_url is null) */}
            {selected.video_url ? (
              <video className="usl-detail-video" controls src={selected.video_url} />
            ) : (
              <div className="usl-detail-media-pending" role="note">
                <Video size={24} aria-hidden="true" />
                <span>{t('common.videoPending')}</span>
              </div>
            )}

            {localizedDescription(selected.description, i18n.language) && (
              <p className="usl-detail-desc">
                {localizedDescription(selected.description, i18n.language)}
              </p>
            )}

            <dl className="usl-detail-list">
              {selected.hand_shape && (
                <DetailRow label={t('dictScreen.handShape')} value={selected.hand_shape} />
              )}
              {selected.movement && (
                <DetailRow label={t('dictScreen.movement')} value={selected.movement} />
              )}
              {selected.location && (
                <DetailRow label={t('dictScreen.location')} value={selected.location} />
              )}
              {selected.difficulty_level && (
                <DetailRow
                  label={t('dictScreen.difficulty')}
                  value={t(`difficulty.${selected.difficulty_level}`, {
                    defaultValue: selected.difficulty_level,
                  })}
                />
              )}
            </dl>

            <button
              type="button"
              className="usl-btn usl-btn-primary usl-w-full"
              onClick={() => speak(selected.word)}
              disabled={!tts.supported}
            >
              <Volume2 size={14} aria-hidden="true" /> {t('dictScreen.speak')}
            </button>
            {!tts.supported && (
              <p className="usl-hint-muted">{t('textScreen.voiceUnsupported')}</p>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="usl-detail-row">
      <dt className="usl-detail-term">{label}</dt>
      <dd className="usl-detail-def">{value}</dd>
    </div>
  );
}
