/**
 * ArtistShowcase — Profiles of artists, from real data.
 *
 * Artists come from cul_artists. bio is localized jsonb; stats (artwork/award/
 * exhibition counts) are real columns.
 *
 * RESPECTFUL DISABILITY DISPLAY (intentional, documented in remlog):
 * The accessibility/medical context badge is rendered ONLY when the row has an
 * explicit, non-null `disability_type` value that the artist themselves declared
 * in their public bio. We never infer, default, or assume a disability for an
 * artist whose field is null (e.g. Gulnora Rasulova). The code value is mapped
 * to a respectful, person-first localized label via i18n (`disability.<code>`);
 * unknown codes are not shown rather than leaking a raw machine code.
 */
import { ArrowLeft, BadgeCheck, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCultureArtists, useDisabilityLabel } from './useCultureData';
import { localized } from './localized';
import { CultureGridSkeleton, CultureErrorState, CultureEmptyState } from './CultureStates';

interface Props {
  onBack: () => void;
}

/** Known disability_type codes we have a respectful localized label for. */
const KNOWN_DISABILITY_CODES = new Set(['hearing', 'visual', 'mobility', 'cognitive', 'speech', 'chronic_illness']);

function initialsOf(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '–';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

export function ArtistShowcase({ onBack }: Props) {
  const { t, i18n } = useTranslation('culture');
  const lang = i18n.language;
  const { data: artists, loading, error, refetch } = useCultureArtists();
  const disabilityLabel = useDisabilityLabel();

  return (
    <div>
      <button className="cu-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="cu-section-title cu-page-title">
        <span aria-hidden="true">🎨</span> {t('artists.title', 'IMKON rassomlar jamoasi')}
      </h1>
      <p className="cu-page-sub">
        {t('artists.subtitle', "O'zbekistonlik ijodkorlarning ilhomlantiruvchi hikoyalari")}
      </p>

      {loading ? (
        <CultureGridSkeleton count={5} />
      ) : error ? (
        <CultureErrorState message={error} onRetry={refetch} />
      ) : artists.length === 0 ? (
        <CultureEmptyState
          emoji="🎨"
          title={t('artists.empty_title', 'Hozircha rassomlar yoʻq')}
        />
      ) : (
        <div className="cu-grid">
          {artists.map((a) => {
            const bio = localized(a.bio, lang);
            // Only resolve a label for an explicitly declared, recognised code.
            const showDisability =
              Boolean(a.disability_type) && KNOWN_DISABILITY_CODES.has(a.disability_type as string);
            const disabilityText = showDisability ? disabilityLabel(a.disability_type) : null;

            return (
              <div key={a.id} className="cu-artist-card" role="article" aria-label={a.full_name}>
                <div className="cu-artist-avatar" aria-hidden="true">
                  {initialsOf(a.full_name)}
                </div>
                <div className="cu-artist-name">
                  {a.full_name}
                  {a.is_verified && (
                    <BadgeCheck
                      size={15}
                      className="cu-artist-verified"
                      aria-label={t('artists.verified', 'Tasdiqlangan rassom')}
                    />
                  )}
                </div>
                {a.art_form && (
                  <div className="cu-artist-form">{t(`art_form.${a.art_form}`, a.art_form)}</div>
                )}

                {/* Respectful, opt-in context badge — only when self-declared. */}
                {disabilityText && (
                  <span className="cu-badge cu-badge-fuchsia cu-artist-context">{disabilityText}</span>
                )}

                {bio && <p className="cu-artist-bio">{bio}</p>}

                {a.website_url && (
                  <a
                    className="cu-artist-link"
                    href={a.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Globe size={13} aria-hidden="true" /> {t('artists.website', 'Veb-sayt')}
                  </a>
                )}

                <div className="cu-artist-stats">
                  <div className="cu-artist-stat">
                    <div className="cu-artist-stat-num">{a.artwork_count ?? 0}</div>
                    <div className="cu-artist-stat-label">{t('artists.stat_works', 'Asar')}</div>
                  </div>
                  <div className="cu-artist-stat">
                    <div className="cu-artist-stat-num cu-stat-amber">{a.award_count ?? 0}</div>
                    <div className="cu-artist-stat-label">{t('artists.stat_awards', 'Mukofot')}</div>
                  </div>
                  <div className="cu-artist-stat">
                    <div className="cu-artist-stat-num cu-stat-indigo">{a.exhibition_count ?? 0}</div>
                    <div className="cu-artist-stat-label">{t('artists.stat_exhibitions', 'Koʻrgazma')}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
