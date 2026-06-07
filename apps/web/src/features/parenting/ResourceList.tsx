import { RefreshCw, FileText, BookOpen, Video, Volume2, Hand, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SkeletonCard } from '@/components/ui';
import { localize } from './localized';
import type { ResourceRow } from './parentingApi';

interface ResourceListProps {
  resources: ResourceRow[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const TYPE_ICON: Record<string, typeof FileText> = {
  article: FileText,
  guide: BookOpen,
  video: Video,
};

/**
 * Renders parenting resources from par_resources with skeleton / error / empty
 * states. Each resource is a non-fabricated row backed by real localized data;
 * resources without a slug are shown as plain (non-link) cards rather than dead
 * focusable controls.
 */
export function ResourceList({ resources, loading, error, onRetry }: ResourceListProps) {
  const { t, i18n } = useTranslation('parenting');

  if (loading) {
    return (
      <div className="pr-grid" aria-hidden="true">
        {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="pr-error-box">
        <p>{t('common.error')}</p>
        <button type="button" className="pr-btn pr-btn-outline" onClick={onRetry}>
          <RefreshCw size={14} aria-hidden="true" /> {t('common.retry')}
        </button>
      </div>
    );
  }

  if (resources.length === 0) {
    return <div role="status" className="pr-empty-box">{t('hub.resourcesEmpty')}</div>;
  }

  const typeLabel = (type: string | null): string => {
    if (type === 'guide') return t('hub.resourceTypeGuide');
    if (type === 'video') return t('hub.resourceTypeVideo');
    return t('hub.resourceTypeArticle');
  };

  return (
    <ul className="pr-resource-list">
      {resources.map((r) => {
        const title = localize(r.title, i18n.language);
        const Icon = TYPE_ICON[r.resource_type ?? 'article'] ?? FileText;
        return (
          <li key={r.id}>
            <article className="pr-resource-row" aria-label={title}>
              <div className="pr-resource-icon" aria-hidden="true"><Icon size={18} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{title}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.3rem' }}>
                  <span className="pr-badge pr-badge-rose">{typeLabel(r.resource_type)}</span>
                  {r.has_audio && <span className="pr-badge pr-badge-blue"><Volume2 size={10} aria-hidden="true" /> {t('hub.hasAudio')}</span>}
                  {r.has_video && <span className="pr-badge pr-badge-violet"><Video size={10} aria-hidden="true" /> {t('hub.hasVideo')}</span>}
                  {r.has_sign_language && <span className="pr-badge pr-badge-green"><Hand size={10} aria-hidden="true" /> {t('hub.hasSign')}</span>}
                  {r.is_simple_language && <span className="pr-badge pr-badge-amber"><Sparkles size={10} aria-hidden="true" /> {t('hub.simpleLanguage')}</span>}
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
