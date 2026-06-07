import { useTranslation } from 'react-i18next';
import { Search, FileEdit, Users, ArrowRight } from 'lucide-react';
import { useSpeakers } from './useSpeakersData';
import { localized } from './localized';
import { feePolicyLabel } from './speakerLabels';
import { SpeakerListSkeleton, SpeakerErrorState, SpeakerEmptyState } from './SpeakerStates';
import type { SpeakerRow } from './speakersApi';

interface Props {
  onGoDirectory: () => void;
  onGoApply: () => void;
  onOpenSpeaker: (id: string) => void;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p.charAt(0).toUpperCase()).join('') || '?';
}

function FeaturedCard({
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
    <button type="button" className="spk-speaker-card spk-speaker-card--featured" onClick={onOpen}>
      <div
        className="spk-avatar"
        style={{ width: 50, height: 50, margin: '0 auto 0.4rem', fontSize: '1.1rem' }}
        aria-hidden="true"
      >
        {initials(speaker.full_name)}
      </div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--theme-text, #111827)' }}>
          {speaker.full_name}
        </div>
        {bio && (
          <div className="spk-clamp-2" style={{ fontSize: '0.68rem', color: '#4b5563', margin: '0.15rem 0' }}>
            {bio}
          </div>
        )}
        <div style={{ fontSize: '0.62rem', color: '#1d4ed8', fontWeight: 600 }}>{feeLabel}</div>
        {speaker.topics.length > 0 && (
          <div style={{ fontSize: '0.65rem', color: '#6b7280' }}>{speaker.topics[0]}</div>
        )}
      </div>
    </button>
  );
}

export function SpeakersLanding({ onGoDirectory, onGoApply, onOpenSpeaker }: Props) {
  const { t } = useTranslation('speakers-bureau');
  // Featured = the most recent active speakers (real rows only).
  const { data: speakers, loading, error, refetch } = useSpeakers({});
  const featured = speakers.slice(0, 4);

  return (
    <div>
      <section className="spk-hero" aria-labelledby="spk-hero-title">
        <div className="spk-hero-badge">{t('hero.badge')}</div>
        <h1 id="spk-hero-title" className="spk-hero-title">
          {t('hero.title')}
        </h1>
        <p className="spk-hero-sub">{t('hero.subtitle')}</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button
            className="spk-btn"
            onClick={onGoDirectory}
            style={{ background: 'white', color: '#1d4ed8' }}
          >
            <Search size={16} aria-hidden="true" /> {t('hero.browseCta')}
          </button>
          <button
            className="spk-btn"
            onClick={onGoApply}
            style={{
              background: 'rgba(255,255,255,0.12)',
              color: 'white',
              border: '1.5px solid rgba(255,255,255,0.35)',
            }}
          >
            <FileEdit size={16} aria-hidden="true" /> {t('hero.applyCta')}
          </button>
        </div>
      </section>

      <section className="spk-section" aria-labelledby="spk-featured-title">
        <h2 id="spk-featured-title" className="spk-section-title">
          {t('featured.title')}
        </h2>
        {loading ? (
          <SpeakerListSkeleton count={2} />
        ) : error ? (
          <SpeakerErrorState message={t('errors.loadFailed')} onRetry={refetch} />
        ) : featured.length === 0 ? (
          <SpeakerEmptyState title={t('featured.empty')} hint={t('featured.emptyHint')} />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '0.75rem',
            }}
          >
            {featured.map((s) => (
              <FeaturedCard
                key={s.id}
                speaker={s}
                feeLabel={feePolicyLabel(t, s.fee_policy)}
                onOpen={() => onOpenSpeaker(s.id)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="spk-section" aria-labelledby="spk-actions-title">
        <h2 id="spk-actions-title" className="spk-section-title">
          {t('landing.actionsTitle')}
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '0.5rem',
          }}
        >
          <button onClick={onGoDirectory} className="spk-btn spk-btn-outline">
            <Users size={16} aria-hidden="true" /> {t('landing.allSpeakers')}
          </button>
          <button onClick={onGoApply} className="spk-btn spk-btn-outline">
            <FileEdit size={16} aria-hidden="true" /> {t('landing.apply')}
          </button>
        </div>
        <p className="spk-fine-print">
          <ArrowRight size={13} aria-hidden="true" /> {t('landing.bookingHint')}
        </p>
      </section>
    </div>
  );
}
