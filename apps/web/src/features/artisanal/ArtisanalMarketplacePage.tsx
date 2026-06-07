/**
 * ArtisanalMarketplacePage — Artisanal handicraft marketplace.
 *
 * Real data: catalog is a union of public.artisan_products + mk handicraft
 * products (see artisanalApi.ts); categories + impact stats are derived from the
 * live catalog (no fabricated numbers, currency is so'm). Buy → real mk_orders
 * (honest payment-pending). Commission → real mk_custom_requests stepper.
 * Favorites → mk_wishlist_items (mk-sourced only; aria-pressed). Patron /
 * apprenticeship / become-artisan CTAs record genuine interest. Fully i18n'd,
 * WCAG-conscious (labeled controls, aria-hidden decorative emoji, AAA chips).
 */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import {
  Palette,
  Star,
  Heart,
  ShoppingCart,
  MapPin,
  Award,
  Crown,
  BookOpen,
  Plus,
  CheckCircle2,
  Sparkles,
  Package,
  Users,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import { useArtisanalCatalog, useArtisanalFavorites } from './useArtisanal';
import { ArtLoading, ArtError, ArtEmpty } from './ArtisanalStates';
import { BuyDialog } from './BuyDialog';
import { CommissionFlow } from './CommissionFlow';
import { InterestButton } from './InterestButton';
import { formatPrice, localeFor, hasRating, craftGlyph, gradientFor } from './artisanalFormat';
import type { ArtisanItem, ArtisanSeller } from './artisanalApi';
import './artisanal.css';

/* ── Item Card ── */
function ItemCard({
  item,
  locale,
  isFavorite,
  onToggleFavorite,
  onBuy,
  t,
}: {
  item: ArtisanItem;
  locale: string;
  isFavorite: boolean;
  onToggleFavorite: (item: ArtisanItem) => void;
  onBuy: (item: ArtisanItem) => void;
  t: TFunction<'artisanal'>;
}) {
  const firstImage = item.images[0];
  return (
    <div
      className="art-card overflow-hidden rounded-2xl border"
      style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
    >
      <div
        className="relative flex h-48 items-center justify-center"
        style={firstImage ? undefined : { background: gradientFor(item.id) }}
      >
        {firstImage ? (
          <img
            src={firstImage}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-6xl" aria-hidden="true">
            {craftGlyph(item.craftType)}
          </span>
        )}
        {item.favoritable && (
          <button
            type="button"
            className="art-fav absolute right-3 top-3"
            aria-pressed={isFavorite}
            aria-label={isFavorite ? t('catalog.remove_favorite') : t('catalog.add_favorite')}
            onClick={() => onToggleFavorite(item)}
          >
            <Heart
              className={cn('h-4 w-4', isFavorite ? 'fill-red-600 text-red-600' : 'text-gray-500')}
              aria-hidden="true"
            />
          </button>
        )}
        {item.isHandmade && (
          <span className="absolute left-3 top-3 art-chip">{t('catalog.handmade')}</span>
        )}
      </div>
      <div className="p-4">
        <h3
          className="mb-1 line-clamp-2 text-sm font-semibold"
          style={{ color: 'var(--theme-text)' }}
        >
          {item.title}
        </h3>
        {item.description && (
          <p
            className="mb-2 line-clamp-2 text-xs"
            style={{ color: 'var(--theme-text-secondary)' }}
          >
            {item.description}
          </p>
        )}
        <div
          className="mb-3 flex items-center gap-3 text-xs"
          style={{ color: 'var(--theme-text-muted)' }}
        >
          {item.region && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" aria-hidden="true" /> {item.region}
            </span>
          )}
          {hasRating(item.rating) && (
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3 text-amber-500" aria-hidden="true" /> {item.rating}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div className="font-bold" style={{ color: 'var(--theme-text)' }}>
            {formatPrice(item.priceUzs, locale)}{' '}
            <span className="text-xs font-normal">{t('common.som')}</span>
          </div>
          <button
            type="button"
            onClick={() => onBuy(item)}
            className="art-card-btn inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700"
          >
            <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" /> {t('catalog.buy')}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Seller Card ── */
function SellerCard({
  seller,
  t,
}: {
  seller: ArtisanSeller;
  t: TFunction<'artisanal'>;
}) {
  return (
    <div
      className="art-card overflow-hidden rounded-2xl border"
      style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
    >
      <div
        className="h-20"
        style={{ background: 'linear-gradient(135deg, #92400e 0%, #b45309 50%, #d97706 100%)' }}
        aria-hidden="true"
      />
      <div className="p-4">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>
            {seller.businessName}
          </h3>
          {seller.verified && (
            <span className="art-chip">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> {t('sellers.verified')}
            </span>
          )}
        </div>
        {seller.description && (
          <p className="mb-2 text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
            {seller.description}
          </p>
        )}
        <div
          className="flex items-center gap-3 text-xs"
          style={{ color: 'var(--theme-text-muted)' }}
        >
          {seller.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" aria-hidden="true" /> {seller.location}
            </span>
          )}
          {seller.productCount !== null && (
            <span className="flex items-center gap-1">
              <Package className="h-3 w-3" aria-hidden="true" />{' '}
              {t('sellers.product_count', { count: seller.productCount })}
            </span>
          )}
          {hasRating(seller.rating) && (
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3 text-amber-500" aria-hidden="true" /> {seller.rating}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Impact Stats (REAL counts) ── */
function ImpactStats({
  impact,
  t,
}: {
  impact: { itemCount: number; sellerCount: number; regionCount: number };
  t: TFunction<'artisanal'>;
}) {
  const stats = [
    { value: impact.sellerCount, label: t('impact.sellers'), color: '#b45309' },
    { value: impact.itemCount, label: t('impact.items'), color: '#059669' },
    { value: impact.regionCount, label: t('impact.regions'), color: '#0891b2' },
  ];
  return (
    <div className="grid grid-cols-3 gap-3">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-xl border p-4 text-center"
          style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
        >
          <div className="text-xl font-bold" style={{ color: s.color }}>
            {s.value}
          </div>
          <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            {s.label}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Main Page ── */
export function ArtisanalMarketplacePage() {
  const { t, i18n } = useTranslation('artisanal');
  const locale = localeFor(i18n.language);
  const { items, sellers, categories, impact, loading, error, reload } = useArtisanalCatalog();
  const { isFavorite, toggleFavorite } = useArtisanalFavorites();
  const [selectedCraft, setSelectedCraft] = useState<string>('all');
  const [buyItem, setBuyItem] = useState<ArtisanItem | null>(null);
  const [buyOpen, setBuyOpen] = useState(false);

  const filteredItems = useMemo(
    () =>
      selectedCraft === 'all'
        ? items
        : items.filter((i) => (i.craftType ?? 'other') === selectedCraft),
    [items, selectedCraft],
  );

  const openBuy = (item: ArtisanItem) => {
    setBuyItem(item);
    setBuyOpen(true);
  };

  return (
    <div className="art-root max-w-6xl space-y-6">
      {/* Hero */}
      <div
        className="overflow-hidden rounded-2xl p-6 md:p-8"
        style={{ background: 'linear-gradient(135deg, #451a03 0%, #78350f 40%, #92400e 100%)' }}
      >
        <div className="mb-2 flex items-center gap-2">
          <Palette className="h-6 w-6 text-amber-300" aria-hidden="true" />
          <Badge
            variant="warning"
            size="sm"
            className="border-amber-400/30 bg-amber-400/20 text-amber-200"
          >
            {t('hero.badge')}
          </Badge>
        </div>
        <h1 className="mb-2 text-2xl font-bold text-white md:text-3xl">{t('hero.title')}</h1>
        <p className="max-w-2xl text-sm text-amber-200">{t('hero.subtitle')}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href="#catalog"
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 font-medium text-black hover:bg-amber-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" /> {t('hero.cta_shop')}
          </a>
          <InterestButton
            type="become_artisan"
            title={t('hero.cta_become')}
            detail={t('interest.become_detail')}
            label={t('hero.cta_become')}
            icon={<Users className="h-4 w-4" aria-hidden="true" />}
            className="rounded-lg border border-amber-400/50 px-4 py-2 text-amber-200 hover:bg-amber-400/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          />
        </div>
      </div>

      {/* Impact (real) */}
      {!loading && !error && (items.length > 0 || sellers.length > 0) && (
        <ImpactStats impact={impact} t={t} />
      )}

      {/* Catalog */}
      <div id="catalog">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2
            className="flex items-center gap-2 text-lg font-semibold"
            style={{ color: 'var(--theme-text)' }}
          >
            <Sparkles className="h-5 w-5 text-amber-500" aria-hidden="true" /> {t('catalog.heading')}
          </h2>
        </div>

        {/* Craft filter (real, derived counts) */}
        {!loading && !error && categories.length > 0 && (
          <div className="mb-4 flex gap-2 overflow-x-auto pb-2" role="group" aria-label={t('catalog.filter_label')}>
            <button
              type="button"
              onClick={() => setSelectedCraft('all')}
              aria-pressed={selectedCraft === 'all'}
              className={cn(
                'art-card-btn whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors',
                selectedCraft === 'all' ? 'bg-amber-600 text-white' : '',
              )}
              style={
                selectedCraft !== 'all'
                  ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' }
                  : undefined
              }
            >
              {t('catalog.all')} ({items.length})
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setSelectedCraft(c.slug)}
                aria-pressed={selectedCraft === c.slug}
                className={cn(
                  'art-card-btn whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors',
                  selectedCraft === c.slug ? 'bg-amber-600 text-white' : '',
                )}
                style={
                  selectedCraft !== c.slug
                    ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' }
                    : undefined
                }
              >
                {t(`craft.${c.slug}`, { defaultValue: c.slug })} ({c.count})
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <ArtLoading label={t('catalog.loading')} />
        ) : error ? (
          <ArtError
            title={t('catalog.error_title')}
            message={t('catalog.error_message')}
            retryLabel={t('common.retry')}
            onRetry={reload}
          />
        ) : items.length === 0 ? (
          <ArtEmpty title={t('catalog.empty_title')} message={t('catalog.empty_message')} />
        ) : filteredItems.length === 0 ? (
          <ArtEmpty title={t('catalog.empty_filter_title')} message={t('catalog.empty_filter_message')} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                locale={locale}
                isFavorite={isFavorite(item.rawId)}
                onToggleFavorite={toggleFavorite}
                onBuy={openBuy}
                t={t}
              />
            ))}
          </div>
        )}
      </div>

      {/* Sellers (real) */}
      {!loading && !error && sellers.length > 0 && (
        <div>
          <h2
            className="mb-3 flex items-center gap-2 text-lg font-semibold"
            style={{ color: 'var(--theme-text)' }}
          >
            <Award className="h-5 w-5 text-purple-500" aria-hidden="true" /> {t('sellers.heading')}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sellers.map((s) => (
              <SellerCard key={s.id} seller={s} t={t} />
            ))}
          </div>
        </div>
      )}

      {/* Commission (real custom request) */}
      <CommissionFlow />

      {/* Patronship — real interest */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-50 p-2">
              <Crown className="h-5 w-5 text-purple-600" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                {t('patron.heading')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('patron.subtitle')}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
            {t('patron.body')}
          </p>
          <InterestButton
            type="patron"
            title={t('patron.cta')}
            detail={t('interest.patron_detail')}
            label={t('patron.cta')}
            icon={<Crown className="h-4 w-4" aria-hidden="true" />}
            className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          />
        </CardContent>
      </Card>

      {/* Apprenticeship — real interest */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-50 p-2">
              <BookOpen className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                {t('apprenticeship.heading')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('apprenticeship.subtitle')}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
            {t('apprenticeship.body')}
          </p>
          <InterestButton
            type="apprenticeship"
            title={t('apprenticeship.cta')}
            detail={t('interest.apprenticeship_detail')}
            label={t('apprenticeship.cta')}
            icon={<BookOpen className="h-4 w-4" aria-hidden="true" />}
            className="rounded-lg border px-5 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          />
        </CardContent>
      </Card>

      {/* Become-artisan CTA — real interest */}
      <div
        className="rounded-2xl p-6 text-center"
        style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)' }}
      >
        <h2 className="mb-2 text-xl font-bold" style={{ color: '#451a03' }}>
          {t('become.heading')}
        </h2>
        <p className="mb-4 text-sm" style={{ color: '#5a2d05' }}>
          {t('become.body')}
        </p>
        <InterestButton
          type="become_artisan"
          title={t('become.cta')}
          detail={t('interest.become_detail')}
          label={t('become.cta')}
          icon={<Plus className="h-4 w-4" aria-hidden="true" />}
          className="rounded-lg bg-amber-600 px-8 py-2.5 font-medium text-white hover:bg-amber-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        />
      </div>

      <BuyDialog item={buyItem} isOpen={buyOpen} onClose={() => setBuyOpen(false)} />
    </div>
  );
}
