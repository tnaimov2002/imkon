/**
 * useArtisanal.ts — Data hooks for the artisanal marketplace.
 *
 * `useArtisanalCatalog` loads the unified catalog + sellers and derives
 * categories/impact stats from real data. `useArtisanalFavorites` manages the
 * wishlist with optimistic updates + rollback (mk-sourced items only).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './artisanalApi';
import type { ArtisanItem, ArtisanSeller, WishlistItem } from './artisanalApi';

interface CatalogState {
  items: ArtisanItem[];
  sellers: ArtisanSeller[];
  categories: api.CatalogCategory[];
  impact: api.ImpactStats;
  loading: boolean;
  error: boolean;
  reload: () => void;
}

const EMPTY_IMPACT: api.ImpactStats = { itemCount: 0, sellerCount: 0, regionCount: 0 };

export function useArtisanalCatalog(): CatalogState {
  const { i18n } = useTranslation('artisanal');
  const lang = i18n.language;
  const [items, setItems] = useState<ArtisanItem[]>([]);
  const [sellers, setSellers] = useState<ArtisanSeller[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    Promise.all([api.listCatalog(lang), api.listSellers(lang)])
      .then(([catalog, sellerList]) => {
        if (cancelled) return;
        setItems(catalog);
        setSellers(sellerList);
      })
      .catch(() => {
        if (cancelled) return;
        setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lang, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  const categories = useMemo(() => api.deriveCategories(items), [items]);
  const impact = useMemo(
    () => (items.length || sellers.length ? api.computeImpactStats(items, sellers) : EMPTY_IMPACT),
    [items, sellers],
  );

  return { items, sellers, categories, impact, loading, error, reload };
}

interface FavoritesState {
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (item: ArtisanItem) => Promise<void>;
  ready: boolean;
}

export function useArtisanalFavorites(): FavoritesState {
  const { user } = useAuth();
  const { t } = useTranslation('artisanal');
  const userId = user?.id;
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [ready, setReady] = useState(false);
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    let cancelled = false;
    if (!userId) {
      setWishlist([]);
      setReady(true);
      return;
    }
    api
      .listWishlist(userId)
      .then((w) => {
        if (!cancelled) setWishlist(w);
      })
      .catch(() => {
        /* non-fatal: keep empty, no toast spam on load */
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const isFavorite = useCallback(
    (productId: string) => wishlist.some((w) => w.product_id === productId),
    [wishlist],
  );

  const toggleFavorite = useCallback(
    async (item: ArtisanItem) => {
      if (!userId) {
        toast.error(tRef.current('errors.sign_in_required'));
        return;
      }
      if (!item.favoritable) {
        toast.error(tRef.current('errors.not_favoritable'));
        return;
      }
      const productId = item.rawId;
      const prev = wishlist;
      const exists = prev.some((w) => w.product_id === productId);
      if (exists) {
        setWishlist(prev.filter((w) => w.product_id !== productId));
        try {
          await api.removeFromWishlist(userId, productId);
          toast.success(tRef.current('toasts.removed_favorite'));
        } catch {
          setWishlist(prev);
          toast.error(tRef.current('errors.favorite'));
        }
      } else {
        setWishlist([
          ...prev,
          { user_id: userId, product_id: productId, added_at: new Date().toISOString() },
        ]);
        try {
          await api.addToWishlist(userId, productId);
          toast.success(tRef.current('toasts.added_favorite'));
        } catch {
          setWishlist(prev);
          toast.error(tRef.current('errors.favorite'));
        }
      }
    },
    [wishlist, userId],
  );

  return { isFavorite, toggleFavorite, ready };
}
