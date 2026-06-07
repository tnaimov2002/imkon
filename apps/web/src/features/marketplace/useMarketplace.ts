/**
 * useMarketplace.ts — Shared cart + wishlist state hooks for the marketplace.
 *
 * Both hooks apply optimistic updates with rollback on failure and surface
 * errors via sonner toasts. State lives in a small React context so the cart
 * badge, catalog, product detail, and cart screen stay in sync without
 * prop-drilling or duplicated server state.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createElement } from 'react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './marketplaceApi';
import type { CartItem, WishlistItem } from './marketplaceApi';

interface MarketplaceState {
  cart: CartItem[];
  wishlist: WishlistItem[];
  cartCount: number;
  cartLoading: boolean;
  ready: boolean;
  isInWishlist: (productId: string) => boolean;
  cartQuantity: (productId: string) => number;
  addToCart: (productId: string) => Promise<void>;
  setQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const MarketplaceContext = createContext<MarketplaceState | undefined>(undefined);

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { t } = useTranslation('marketplace');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const userId = user?.id;

  // Keep latest t() without forcing callback identity churn.
  const tRef = useRef(t);
  tRef.current = t;

  const refresh = useCallback(async () => {
    if (!userId) {
      setCart([]);
      setWishlist([]);
      setReady(true);
      return;
    }
    setCartLoading(true);
    try {
      const [c, w] = await Promise.all([api.listCart(userId), api.listWishlist(userId)]);
      setCart(c);
      setWishlist(w);
    } catch {
      // Non-fatal: leave existing state, surface a quiet toast once.
      toast.error(tRef.current('errors.cart_load'));
    } finally {
      setCartLoading(false);
      setReady(true);
    }
  }, [userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const requireAuth = useCallback((): boolean => {
    if (!userId) {
      toast.error(tRef.current('errors.sign_in_required'));
      return false;
    }
    return true;
  }, [userId]);

  const addToCart = useCallback(
    async (productId: string) => {
      if (!requireAuth() || !userId) return;
      const prev = cart;
      const existing = prev.find((i) => i.product_id === productId);
      const optimistic = existing
        ? prev.map((i) =>
            i.product_id === productId ? { ...i, quantity: i.quantity + 1 } : i,
          )
        : [
            ...prev,
            {
              user_id: userId,
              product_id: productId,
              quantity: 1,
              added_at: new Date().toISOString(),
            },
          ];
      setCart(optimistic);
      try {
        const row = await api.addToCart(userId, productId, 1);
        setCart((cur) => cur.map((i) => (i.product_id === productId ? row : i)));
        toast.success(tRef.current('toasts.added_to_cart'));
      } catch {
        setCart(prev);
        toast.error(tRef.current('errors.add_to_cart'));
      }
    },
    [cart, requireAuth, userId],
  );

  const setQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!userId) return;
      const prev = cart;
      if (quantity < 1) return;
      setCart(prev.map((i) => (i.product_id === productId ? { ...i, quantity } : i)));
      try {
        await api.setCartQuantity(userId, productId, quantity);
      } catch {
        setCart(prev);
        toast.error(tRef.current('errors.update_cart'));
      }
    },
    [cart, userId],
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      if (!userId) return;
      const prev = cart;
      setCart(prev.filter((i) => i.product_id !== productId));
      try {
        await api.removeFromCart(userId, productId);
        toast.success(tRef.current('toasts.removed_from_cart'));
      } catch {
        setCart(prev);
        toast.error(tRef.current('errors.remove_cart'));
      }
    },
    [cart, userId],
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!requireAuth() || !userId) return;
      const prev = wishlist;
      const exists = prev.some((i) => i.product_id === productId);
      if (exists) {
        setWishlist(prev.filter((i) => i.product_id !== productId));
        try {
          await api.removeFromWishlist(userId, productId);
          toast.success(tRef.current('toasts.removed_from_wishlist'));
        } catch {
          setWishlist(prev);
          toast.error(tRef.current('errors.wishlist'));
        }
      } else {
        setWishlist([
          ...prev,
          { user_id: userId, product_id: productId, added_at: new Date().toISOString() },
        ]);
        try {
          await api.addToWishlist(userId, productId);
          toast.success(tRef.current('toasts.added_to_wishlist'));
        } catch {
          setWishlist(prev);
          toast.error(tRef.current('errors.wishlist'));
        }
      }
    },
    [wishlist, requireAuth, userId],
  );

  const value = useMemo<MarketplaceState>(
    () => ({
      cart,
      wishlist,
      cartCount: cart.reduce((sum, i) => sum + (i.quantity ?? 0), 0),
      cartLoading,
      ready,
      isInWishlist: (productId: string) => wishlist.some((i) => i.product_id === productId),
      cartQuantity: (productId: string) =>
        cart.find((i) => i.product_id === productId)?.quantity ?? 0,
      addToCart,
      setQuantity,
      removeFromCart,
      toggleWishlist,
      refresh,
    }),
    [
      cart,
      wishlist,
      cartLoading,
      ready,
      addToCart,
      setQuantity,
      removeFromCart,
      toggleWishlist,
      refresh,
    ],
  );

  return createElement(MarketplaceContext.Provider, { value }, children);
}

export function useMarketplace(): MarketplaceState {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return ctx;
}
