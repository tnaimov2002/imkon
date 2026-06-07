/**
 * Shared loader for the premium feature.
 *
 * Loads the catalog (billing_plans — public), the user's live subscription
 * (honest null when on Free), and the user's discount applications in parallel.
 * Exposes honest loading / error / empty state plus a refetch so screens stay in
 * sync after a real mutation (start trial / cancel / apply for discount).
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchPlans,
  fetchCurrentSubscription,
  fetchDiscountApplications,
  type BillingPlan,
  type Subscription,
  type DiscountApplication,
} from './premiumApi';

export interface PremiumData {
  plans: BillingPlan[];
  subscription: Subscription | null;
  discounts: DiscountApplication[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function usePremiumData(): PremiumData {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [plans, setPlans] = useState<BillingPlan[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [discounts, setDiscounts] = useState<DiscountApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Avoid setting state after unmount during async loads.
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Plans are public; subscription + discounts require a signed-in user.
      const [plansData, subData, discountData] = await Promise.all([
        fetchPlans(),
        userId ? fetchCurrentSubscription(userId) : Promise.resolve(null),
        userId ? fetchDiscountApplications() : Promise.resolve([]),
      ]);
      if (!mountedRef.current) return;
      setPlans(plansData);
      setSubscription(subData);
      setDiscounts(discountData);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err instanceof Error ? err.message : 'LOAD_FAILED');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { plans, subscription, discounts, loading, error, refetch: load };
}
