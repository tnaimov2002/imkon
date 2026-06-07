import { useEffect, useRef } from 'react';
import { ArrowLeft, Bot } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSupabaseQuery } from '@/hooks/useSupabase';
import { ResourceList } from './ResourceList';
import type { ResourceRow } from './parentingApi';

interface Props { onBack: () => void; onGoCoach: () => void; }

export function ParentsOfPWDHub({ onBack, onGoCoach }: Props) {
  const { t } = useTranslation('parenting');
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { headingRef.current?.focus(); }, []);

  const { data, loading, error, refetch } = useSupabaseQuery<ResourceRow>('par_resources', {
    filters: { published: true },
    orderBy: { column: 'created_at', ascending: true },
  });

  return (
    <div>
      <button type="button" className="pr-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>

      <div style={{ background: 'linear-gradient(135deg, #dbeafe, #ede9fe)', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #bfdbfe', marginBottom: '2rem' }}>
        <h1 ref={headingRef} tabIndex={-1} className="pr-screen-heading" style={{ fontWeight: 800, fontSize: '1.3rem', color: '#1e40af', marginBottom: '0.5rem' }}>
          {t('hub.pwdTitle')}
        </h1>
        <p style={{ fontSize: '0.85rem', color: '#3730a3', lineHeight: 1.6 }}>{t('hub.pwdBody')}</p>
        <button type="button" className="pr-btn pr-btn-primary" onClick={onGoCoach} style={{ marginTop: '0.75rem', fontSize: '0.8rem' }}>
          <Bot size={15} aria-hidden="true" /> {t('hub.talkToCoach')}
        </button>
      </div>

      <div className="pr-section">
        <h2 className="pr-section-title">{t('hub.resourcesTitle')}</h2>
        <ResourceList resources={data} loading={loading} error={error} onRetry={() => void refetch()} />
      </div>
    </div>
  );
}
