import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Search } from 'lucide-react';
import { useSpeakers, useSpeakerTopics } from './useSpeakersData';
import { localized } from './localized';
import { feePolicyLabel, formatLabel, languageLabel } from './speakerLabels';
import { SpeakerListSkeleton, SpeakerErrorState, SpeakerEmptyState } from './SpeakerStates';
import { FEE_POLICIES, SPEAKER_FORMATS, type SpeakerRow } from './speakersApi';

interface Props {
  onBack: () => void;
  onOpenSpeaker: (id: string) => void;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p.charAt(0).toUpperCase()).join('') || '?';
}

function DirectoryCard({
  speaker,
  onOpen,
  feeLabel,
}: {
  speaker: SpeakerRow;
  onOpen: () => void;
  feeLabel: string;
}) {
  const { i18n } = useTranslation('speakers-bureau');
  const bio = localized(speaker.bio, i18n.language);
  return (
    <button
      type="button"
      className="spk-speaker-card"
      onClick={onOpen}
      style={{ marginBottom: '0.75rem', display: 'flex', gap: '0.75rem', width: '100%', textAlign: 'left' }}
    >
      <div className="spk-avatar" aria-hidden="true">
        {initials(speaker.full_name)}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>{speaker.full_name}</span>
          <span className="spk-tag">{feeLabel}</span>
        </div>
        {bio && (
          <div className="spk-clamp-2" style={{ fontSize: '0.72rem', color: '#4b5563', marginBottom: '0.2rem' }}>
            {bio}
          </div>
        )}
        {speaker.topics.length > 0 && (
          <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
            {speaker.topics.slice(0, 4).map((tp) => (
              <span key={tp} className="spk-tag" style={{ fontSize: '0.6rem' }}>
                {tp}
              </span>
            ))}
          </div>
        )}
        {(speaker.region || speaker.formats.length > 0) && (
          <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>
            {speaker.region ? `${speaker.region} · ` : ''}
            {speaker.formats.map((f) => f).join(', ')}
          </div>
        )}
      </div>
    </button>
  );
}

export function SpeakersDirectory({ onBack, onOpenSpeaker }: Props) {
  const { t } = useTranslation('speakers-bureau');
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('');
  const [format, setFormat] = useState('');
  const [feePolicy, setFeePolicy] = useState('');

  const filters = useMemo(
    () => ({
      search: search || undefined,
      topic: topic || undefined,
      format: format || undefined,
      feePolicy: feePolicy || undefined,
    }),
    [search, topic, format, feePolicy],
  );

  const { data: speakers, loading, error, refetch } = useSpeakers(filters);
  const topics = useSpeakerTopics();

  return (
    <div>
      <button className="spk-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="spk-section-title" style={{ fontSize: '1.3rem' }}>
        {t('directory.title')}
      </h1>

      <div
        className="spk-filters"
        role="search"
        aria-label={t('directory.searchRegion')}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search
            size={16}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#9ca3af',
            }}
          />
          <label htmlFor="spk-search" className="spk-sr-only">
            {t('directory.searchLabel')}
          </label>
          <input
            id="spk-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('directory.searchPlaceholder')}
            className="spk-input"
            style={{ paddingLeft: '2rem' }}
          />
        </div>

        <label htmlFor="spk-topic" className="spk-sr-only">
          {t('directory.topicLabel')}
        </label>
        <select
          id="spk-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="spk-input spk-select"
        >
          <option value="">{t('directory.allTopics')}</option>
          {topics.map((tp) => (
            <option key={tp} value={tp}>
              {tp}
            </option>
          ))}
        </select>

        <label htmlFor="spk-format" className="spk-sr-only">
          {t('directory.formatLabel')}
        </label>
        <select
          id="spk-format"
          value={format}
          onChange={(e) => setFormat(e.target.value)}
          className="spk-input spk-select"
        >
          <option value="">{t('directory.allFormats')}</option>
          {SPEAKER_FORMATS.map((f) => (
            <option key={f} value={f}>
              {formatLabel(t, f)}
            </option>
          ))}
        </select>

        <label htmlFor="spk-fee" className="spk-sr-only">
          {t('directory.feeLabel')}
        </label>
        <select
          id="spk-fee"
          value={feePolicy}
          onChange={(e) => setFeePolicy(e.target.value)}
          className="spk-input spk-select"
        >
          <option value="">{t('directory.allFees')}</option>
          {FEE_POLICIES.map((f) => (
            <option key={f} value={f}>
              {feePolicyLabel(t, f)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <SpeakerListSkeleton count={4} />
      ) : error ? (
        <SpeakerErrorState message={t('errors.loadFailed')} onRetry={refetch} />
      ) : speakers.length === 0 ? (
        <SpeakerEmptyState
          title={
            search || topic || format || feePolicy
              ? t('directory.noMatches')
              : t('directory.empty')
          }
          hint={
            search || topic || format || feePolicy
              ? t('directory.noMatchesHint')
              : t('directory.emptyHint')
          }
        />
      ) : (
        <div role="list" aria-label={t('directory.resultsLabel', { count: speakers.length })}>
          <p className="spk-result-count" aria-live="polite">
            {t('directory.resultsLabel', { count: speakers.length })}
          </p>
          {speakers.map((s) => (
            <div role="listitem" key={s.id}>
              <DirectoryCard
                speaker={s}
                feeLabel={feePolicyLabel(t, s.fee_policy)}
                onOpen={() => onOpenSpeaker(s.id)}
              />
            </div>
          ))}
        </div>
      )}
      {/* Language reference rendered for screen-reader hint when languages exist. */}
      <p className="spk-sr-only">{t('directory.langHint', { langs: [languageLabel(t, 'uz')].join(', ') })}</p>
    </div>
  );
}
