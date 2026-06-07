/**
 * InclusiveEducation — Real education institutions for children with disabilities.
 *
 * Data comes from public.institutions (verified, public-read). External links use
 * each institution's real website (validated before rendering the anchor). The
 * "Details" action opens an in-app modal — no dead buttons, no example.com links.
 */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Star,
  MapPin,
  ExternalLink,
  ChevronRight,
  Phone,
  Accessibility,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { useInstitutions } from './useBolalarData';
import type { InstitutionRow } from './bolalarApi';

interface InclusiveEducationProps {
  onBack: () => void;
}

function institutionTypeKey(type: string | null): string {
  switch (type) {
    case 'university':
      return 'eduType.university';
    case 'center':
      return 'eduType.center';
    case 'online':
      return 'eduType.online';
    case 'school':
      return 'eduType.school';
    default:
      return 'eduType.other';
  }
}

function isValidHttpUrl(value: string | null): value is string {
  if (!value) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function toNumber(value: number | string | null): number | null {
  if (value === null) return null;
  const n = typeof value === 'string' ? Number(value) : value;
  return Number.isFinite(n) ? n : null;
}

export function InclusiveEducation({ onBack }: InclusiveEducationProps) {
  const { t } = useTranslation('bolalar');
  const { data: institutions, loading, error, refetch } = useInstitutions();

  const [activeType, setActiveType] = useState<string | null>(null);
  const [detail, setDetail] = useState<InstitutionRow | null>(null);

  const types = useMemo(() => {
    const set = new Set<string>();
    for (const it of institutions) if (it.type) set.add(it.type);
    return [...set];
  }, [institutions]);

  const filtered = useMemo(
    () => (activeType ? institutions.filter((it) => it.type === activeType) : institutions),
    [institutions, activeType],
  );

  return (
    <div className="bolalar-education">
      <div className="bolalar-section-header">
        <button className="bolalar-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="bolalar-section-header__text">
          <h1 className="bolalar-section-title">{t('education.title')}</h1>
          <p className="bolalar-section-subtitle" role="status" aria-live="polite">
            {loading
              ? t('common.loading')
              : error
                ? t('common.error')
                : t('education.resultCount', { count: filtered.length })}
          </p>
        </div>
      </div>

      {/* Type filter */}
      {!loading && !error && types.length > 0 && (
        <div className="bolalar-filter-chips" role="group" aria-label={t('education.filterLabel')}>
          <button
            className={`bolalar-filter-chip ${!activeType ? 'bolalar-filter-chip--active' : ''}`}
            onClick={() => setActiveType(null)}
            aria-pressed={!activeType}
          >
            {t('education.allTypes')}
          </button>
          {types.map((type) => (
            <button
              key={type}
              className={`bolalar-filter-chip ${activeType === type ? 'bolalar-filter-chip--active' : ''}`}
              onClick={() => setActiveType(activeType === type ? null : type)}
              aria-pressed={activeType === type}
            >
              {t(institutionTypeKey(type))}
            </button>
          ))}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="bolalar-edu-list" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bolalar-skeleton-card" />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bolalar-state bolalar-state--error" role="alert">
          <AlertCircle className="h-8 w-8" aria-hidden="true" />
          <p>{t('common.error')}</p>
          <button className="bolalar-btn bolalar-btn--outline bolalar-btn--sm" onClick={() => void refetch()}>
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filtered.length === 0 && (
        <div className="bolalar-state bolalar-state--empty">
          <GraduationCap className="h-10 w-10" aria-hidden="true" />
          <p className="bolalar-state__desc">{t('education.empty')}</p>
        </div>
      )}

      {/* List */}
      {!loading && !error && filtered.length > 0 && (
        <ul className="bolalar-edu-list">
          {filtered.map((it) => {
            const rating = toNumber(it.rating);
            const location = [it.city, it.region].filter(Boolean).join(', ');
            const hasUrl = isValidHttpUrl(it.website);
            return (
              <li key={it.id} className="bolalar-edu-card">
                <div className="bolalar-edu-card__badge bolalar-edu-card__badge--teal">
                  {t(institutionTypeKey(it.type))}
                </div>
                <h3 className="bolalar-edu-card__title">{it.name}</h3>
                {it.is_accessible && it.accessibility_features && it.accessibility_features.length > 0 && (
                  <div className="bolalar-edu-card__features">
                    {it.accessibility_features.map((feat) => (
                      <span key={feat} className="bolalar-edu-feature">
                        <Accessibility className="h-3 w-3" aria-hidden="true" />
                        {t(`accessFeature.${feat}`, { defaultValue: feat })}
                      </span>
                    ))}
                  </div>
                )}
                <div className="bolalar-edu-card__meta">
                  {location && (
                    <span>
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {location}
                    </span>
                  )}
                  {rating !== null && (
                    <span>
                      <Star className="h-3.5 w-3.5" style={{ color: '#b45309' }} aria-hidden="true" /> {rating.toFixed(1)}
                    </span>
                  )}
                </div>
                <div className="bolalar-edu-card__action">
                  {hasUrl ? (
                    <a
                      href={it.website as string}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bolalar-btn bolalar-btn--outline bolalar-btn--sm"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('education.visitSite')}
                    </a>
                  ) : (
                    <button
                      className="bolalar-btn bolalar-btn--outline bolalar-btn--sm"
                      onClick={() => setDetail(it)}
                    >
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('education.details')}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Detail modal (for institutions without a website) */}
      <Dialog
        isOpen={detail !== null}
        onClose={() => setDetail(null)}
        title={detail?.name ?? ''}
        size="md"
      >
        {detail && (
          <div className="bolalar-detail">
            <p className="bolalar-detail__row">
              <strong>{t('education.detail.type')}:</strong> {t(institutionTypeKey(detail.type))}
            </p>
            {[detail.city, detail.region].filter(Boolean).length > 0 && (
              <p className="bolalar-detail__row">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {[detail.city, detail.region].filter(Boolean).join(', ')}
                {detail.address ? ` — ${detail.address}` : ''}
              </p>
            )}
            {detail.phone && (
              <p className="bolalar-detail__row">
                <Phone className="h-4 w-4" aria-hidden="true" />
                <a href={`tel:${detail.phone.replace(/\s+/g, '')}`}>{detail.phone}</a>
              </p>
            )}
            {detail.is_accessible && detail.accessibility_features && detail.accessibility_features.length > 0 && (
              <div className="bolalar-edu-card__features">
                {detail.accessibility_features.map((feat) => (
                  <span key={feat} className="bolalar-edu-feature">
                    {t(`accessFeature.${feat}`, { defaultValue: feat })}
                  </span>
                ))}
              </div>
            )}
            {!detail.phone && !detail.address && (
              <p className="bolalar-detail__row bolalar-detail__muted">{t('education.detail.noContact')}</p>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
