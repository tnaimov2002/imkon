/**
 * TherapyFinder — Find real therapy / rehabilitation facilities.
 *
 * Data comes from public.hlth_facilities (verified state-owned facilities). No
 * fabricated named therapists or invented phone numbers. Favorites are saved on
 * this device only (honest scope — labelled in the UI). Honest loading / error /
 * empty states; result count announced via aria-live.
 */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Search, MapPin, Star, Phone, Globe, Heart, Accessibility, AlertCircle, Building2 } from 'lucide-react';
import { useFacilities, useFacilityFavorites } from './useBolalarData';
import type { FacilityRow } from './bolalarApi';

interface TherapyFinderProps {
  onBack: () => void;
}

function facilityTypeKey(type: string | null): string {
  switch (type) {
    case 'rehab_center':
      return 'facilityType.rehab';
    case 'hospital':
      return 'facilityType.hospital';
    case 'clinic':
      return 'facilityType.clinic';
    default:
      return 'facilityType.other';
  }
}

function toNumber(value: number | string | null): number | null {
  if (value === null) return null;
  const n = typeof value === 'string' ? Number(value) : value;
  return Number.isFinite(n) ? n : null;
}

export function TherapyFinder({ onBack }: TherapyFinderProps) {
  const { t } = useTranslation('bolalar');
  const { data: facilities, loading, error, refetch } = useFacilities();
  const { isFavorite, toggle } = useFacilityFavorites();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeType, setActiveType] = useState<string | null>(null);

  const types = useMemo(() => {
    const set = new Set<string>();
    for (const f of facilities) if (f.type) set.add(f.type);
    return [...set];
  }, [facilities]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return facilities
      .filter((f) => !activeType || f.type === activeType)
      .filter((f) => {
        if (!q) return true;
        const haystack = [
          f.name,
          f.region,
          f.district,
          f.address,
          ...(f.specializations ?? []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
  }, [facilities, activeType, searchQuery]);

  const renderResultCount = () => {
    if (loading) return t('common.loading');
    if (error) return t('common.error');
    return t('therapy.resultCount', { count: filtered.length });
  };

  return (
    <div className="bolalar-therapy">
      <div className="bolalar-section-header">
        <button className="bolalar-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="bolalar-section-header__text">
          <h1 className="bolalar-section-title">{t('therapy.title')}</h1>
          <p className="bolalar-section-subtitle" role="status" aria-live="polite">
            {renderResultCount()}
          </p>
        </div>
      </div>

      {/* Search & filter */}
      <div className="bolalar-toolbar">
        <div className="bolalar-search">
          <Search className="h-4 w-4 bolalar-search__icon" aria-hidden="true" />
          <label htmlFor="bolalar-therapy-search" className="bolalar-sr-only">
            {t('therapy.searchLabel')}
          </label>
          <input
            id="bolalar-therapy-search"
            type="text"
            className="bolalar-search__input"
            placeholder={t('therapy.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        {types.length > 0 && (
          <div className="bolalar-filter-chips" role="group" aria-label={t('therapy.filterLabel')}>
            <button
              className={`bolalar-filter-chip ${!activeType ? 'bolalar-filter-chip--active' : ''}`}
              onClick={() => setActiveType(null)}
              aria-pressed={!activeType}
            >
              {t('therapy.allTypes')}
            </button>
            {types.map((type) => (
              <button
                key={type}
                className={`bolalar-filter-chip ${activeType === type ? 'bolalar-filter-chip--active' : ''}`}
                onClick={() => setActiveType(activeType === type ? null : type)}
                aria-pressed={activeType === type}
              >
                {t(facilityTypeKey(type))}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="bolalar-specialists" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bolalar-skeleton-card bolalar-skeleton-card--tall" />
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

      {/* Empty (no facilities at all) */}
      {!loading && !error && facilities.length === 0 && (
        <div className="bolalar-state bolalar-state--empty">
          <Building2 className="h-10 w-10" aria-hidden="true" />
          <p className="bolalar-state__desc">{t('therapy.emptyAll')}</p>
        </div>
      )}

      {/* Empty (filtered to zero) */}
      {!loading && !error && facilities.length > 0 && filtered.length === 0 && (
        <div className="bolalar-state bolalar-state--empty">
          <Search className="h-10 w-10" aria-hidden="true" />
          <p className="bolalar-state__desc">{t('therapy.emptyFiltered')}</p>
          <button
            className="bolalar-btn bolalar-btn--outline bolalar-btn--sm"
            onClick={() => {
              setSearchQuery('');
              setActiveType(null);
            }}
          >
            {t('therapy.resetFilters')}
          </button>
        </div>
      )}

      {/* Results */}
      {!loading && !error && filtered.length > 0 && (
        <>
          <p className="bolalar-favorites-note">{t('therapy.favoritesNote')}</p>
          <div className="bolalar-specialists">
            {filtered.map((f) => (
              <FacilityCard
                key={f.id}
                facility={f}
                favorite={isFavorite(f.id)}
                onToggleFavorite={() => toggle(f.id)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

interface FacilityCardProps {
  facility: FacilityRow;
  favorite: boolean;
  onToggleFavorite: () => void;
}

function FacilityCard({ facility: f, favorite, onToggleFavorite }: FacilityCardProps) {
  const { t } = useTranslation('bolalar');
  const rating = toNumber(f.rating);
  const access = toNumber(f.pwd_accessibility_score);
  const location = [f.district, f.region].filter(Boolean).join(', ');

  return (
    <div className="bolalar-specialist-card">
      <div className="bolalar-specialist-card__header">
        <div className="bolalar-specialist-card__avatar bolalar-facility-avatar" aria-hidden="true">
          <Building2 className="h-5 w-5" />
        </div>
        <div className="bolalar-specialist-card__info">
          <h3 className="bolalar-specialist-card__name">{f.name}</h3>
          <span className="bolalar-specialist-card__type">{t(facilityTypeKey(f.type))}</span>
        </div>
        <button
          className={`bolalar-fav-btn ${favorite ? 'bolalar-fav-btn--active' : ''}`}
          onClick={onToggleFavorite}
          aria-pressed={favorite}
          aria-label={favorite ? t('therapy.unfavoriteAria', { name: f.name }) : t('therapy.favoriteAria', { name: f.name })}
        >
          <Heart className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="bolalar-specialist-card__rating">
        {rating !== null && (
          <>
            <Star className="h-4 w-4" style={{ color: '#b45309', fill: '#b45309' }} aria-hidden="true" />
            <span className="bolalar-specialist-card__rating-value">{rating.toFixed(1)}</span>
          </>
        )}
        {access !== null && (
          <span className="bolalar-access-badge" title={t('therapy.accessScore')}>
            <Accessibility className="h-3.5 w-3.5" aria-hidden="true" />
            {access.toFixed(1)}
          </span>
        )}
        {f.is_state_owned && (
          <span className="bolalar-state-badge">{t('therapy.stateOwned')}</span>
        )}
      </div>

      {f.specializations && f.specializations.length > 0 && (
        <div className="bolalar-specialist-card__specs">
          {f.specializations.map((s) => (
            <span key={s} className="bolalar-spec-tag">
              {t(`specialization.${s}`, { defaultValue: s })}
            </span>
          ))}
        </div>
      )}

      <div className="bolalar-specialist-card__footer">
        <div className="bolalar-specialist-card__meta">
          {location && (
            <span>
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {location}
              {f.address ? ` — ${f.address}` : ''}
            </span>
          )}
        </div>
        <div className="bolalar-specialist-card__actions">
          {f.website && (
            <a
              href={f.website}
              target="_blank"
              rel="noopener noreferrer"
              className="bolalar-btn bolalar-btn--outline bolalar-btn--sm"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              {t('therapy.website')}
            </a>
          )}
          {f.phone && (
            <a href={`tel:${f.phone.replace(/\s+/g, '')}`} className="bolalar-btn bolalar-btn--primary bolalar-btn--sm">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {t('therapy.call')}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
