import { useTranslation } from 'react-i18next';
import { ArrowLeft, BookOpen, Mic, Info, Globe, MapPin, Wallet } from 'lucide-react';
import { Tabs } from '@/components/ui';
import { useSpeaker } from './useSpeakersData';
import { localized } from './localized';
import { feePolicyLabel, formatLabel, languageLabel } from './speakerLabels';
import { computeQuote } from './speakersApi';
import { SpeakerListSkeleton, SpeakerErrorState, SpeakerEmptyState } from './SpeakerStates';

interface Props {
  speakerId: string | null;
  onBack: () => void;
  onBook: (id: string) => void;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p.charAt(0).toUpperCase()).join('') || '?';
}

export function SpeakerProfile({ speakerId, onBack, onBook }: Props) {
  const { t, i18n } = useTranslation('speakers-bureau');
  const { data: speaker, loading, error, refetch } = useSpeaker(speakerId);

  const back = (
    <button className="spk-back" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
    </button>
  );

  if (loading) {
    return (
      <div>
        {back}
        <SpeakerListSkeleton count={1} />
      </div>
    );
  }
  if (error) {
    return (
      <div>
        {back}
        <SpeakerErrorState message={t('errors.loadFailed')} onRetry={refetch} />
      </div>
    );
  }
  if (!speaker) {
    return (
      <div>
        {back}
        <SpeakerEmptyState title={t('profile.notFound')} hint={t('profile.notFoundHint')} />
      </div>
    );
  }

  const bio = localized(speaker.bio, i18n.language);
  const quote = computeQuote(speaker.fee_policy);

  const detailsPanel = (
    <div className="spk-card" style={{ padding: '1rem' }}>
      <dl className="spk-detail-list">
        {speaker.languages.length > 0 && (
          <div className="spk-detail-row">
            <dt>
              <Globe size={15} aria-hidden="true" /> {t('profile.languages')}
            </dt>
            <dd>{speaker.languages.map((l) => languageLabel(t, l)).join(', ')}</dd>
          </div>
        )}
        {speaker.formats.length > 0 && (
          <div className="spk-detail-row">
            <dt>
              <Mic size={15} aria-hidden="true" /> {t('profile.formats')}
            </dt>
            <dd>{speaker.formats.map((f) => formatLabel(t, f)).join(', ')}</dd>
          </div>
        )}
        {speaker.region && (
          <div className="spk-detail-row">
            <dt>
              <MapPin size={15} aria-hidden="true" /> {t('profile.region')}
            </dt>
            <dd>{speaker.region}</dd>
          </div>
        )}
        <div className="spk-detail-row">
          <dt>
            <Wallet size={15} aria-hidden="true" /> {t('profile.fee')}
          </dt>
          <dd>{feePolicyLabel(t, speaker.fee_policy)}</dd>
        </div>
      </dl>
      <p className="spk-fine-print" style={{ marginTop: '0.75rem' }}>
        {t(`quote.${quote.feeKey === 'quote_free' ? 'free' : quote.feeKey === 'quote_honorarium' ? 'honorarium' : 'paid'}`)}
      </p>
    </div>
  );

  return (
    <div>
      {back}

      <div
        style={{
          background: 'white',
          borderRadius: '18px',
          padding: '1.25rem',
          border: '2px solid #dbeafe',
          marginBottom: '1rem',
        }}
      >
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
          <div className="spk-avatar" style={{ width: 80, height: 80, fontSize: '1.6rem' }} aria-hidden="true">
            {initials(speaker.full_name)}
          </div>
          <div>
            <h1 style={{ fontWeight: 800, fontSize: '1.2rem', margin: 0 }}>{speaker.full_name}</h1>
            {speaker.topics.length > 0 && (
              <div style={{ fontSize: '0.82rem', color: '#4b5563' }}>
                {speaker.topics.slice(0, 3).join(' · ')}
              </div>
            )}
            <div style={{ fontSize: '0.74rem', color: '#1d4ed8', fontWeight: 600 }}>
              {feePolicyLabel(t, speaker.fee_policy)}
            </div>
          </div>
        </div>
        <button
          className="spk-btn spk-btn-primary"
          onClick={() => onBook(speaker.id)}
          style={{ width: '100%' }}
        >
          {t('profile.bookCta')}
        </button>
      </div>

      <Tabs
        ariaLabel={t('profile.tabsLabel')}
        items={[
          {
            id: 'bio',
            label: t('profile.tabBio'),
            icon: <BookOpen size={15} aria-hidden="true" />,
            content: (
              <div className="spk-card" style={{ padding: '1rem' }}>
                {bio ? (
                  <p style={{ fontSize: '0.9rem', color: '#374151', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                    {bio}
                  </p>
                ) : (
                  <SpeakerEmptyState title={t('profile.noBio')} icon={<Info size={24} aria-hidden="true" />} />
                )}
              </div>
            ),
          },
          {
            id: 'topics',
            label: t('profile.tabTopics'),
            icon: <Mic size={15} aria-hidden="true" />,
            content:
              speaker.topics.length > 0 ? (
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {speaker.topics.map((tp) => (
                    <span key={tp} className="spk-tag" style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem' }}>
                      {tp}
                    </span>
                  ))}
                </div>
              ) : (
                <SpeakerEmptyState title={t('profile.noTopics')} icon={<Info size={24} aria-hidden="true" />} />
              ),
          },
          {
            id: 'details',
            label: t('profile.tabDetails'),
            icon: <Info size={15} aria-hidden="true" />,
            content: detailsPanel,
          },
        ]}
      />
    </div>
  );
}
