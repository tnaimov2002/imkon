/**
 * useEmergencyPlan — single source of truth for the user's emergency plan.
 *
 * The plan row (public.emergency_plans, RLS auth.uid()=user_id) stores BOTH:
 *   - steps              → plan sections (PlanSection[])
 *   - supplies_checklist → emergency kit  (KitItem[])
 *
 * Both the plan card and the kit card consume this hook so they edit the same
 * row consistently. Writes are optimistic with rollback on failure.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  emptyPlan,
  fetchPlan,
  savePlan,
  type EmergencyPlan,
  type KitItem,
  type PlanSection,
} from './crisisApi';

export type PlanLoadState = 'idle' | 'loading' | 'loaded' | 'error' | 'unauthenticated';

export interface UseEmergencyPlan {
  plan: EmergencyPlan;
  loadState: PlanLoadState;
  saving: boolean;
  reload: () => Promise<void>;
  /** Persist a section's detail + done flag. Returns true on success. */
  saveSection: (key: string, detail: string, done: boolean) => Promise<boolean>;
  /** Optimistic kit toggle with rollback. Returns true on success. */
  toggleKitItem: (key: string, checked: boolean) => Promise<boolean>;
}

export function useEmergencyPlan(): UseEmergencyPlan {
  const { user } = useAuth();
  const [plan, setPlan] = useState<EmergencyPlan>(emptyPlan);
  const [loadState, setLoadState] = useState<PlanLoadState>('idle');
  const [saving, setSaving] = useState(false);
  const planRef = useRef<EmergencyPlan>(plan);
  planRef.current = plan;

  const reload = useCallback(async () => {
    if (!user?.id) {
      setLoadState('unauthenticated');
      return;
    }
    setLoadState('loading');
    try {
      const loaded = await fetchPlan(user.id);
      setPlan(loaded);
      setLoadState('loaded');
    } catch {
      setLoadState('error');
    }
  }, [user?.id]);

  useEffect(() => {
    reload();
  }, [reload]);

  const saveSection = useCallback(
    async (key: string, detail: string, done: boolean): Promise<boolean> => {
      if (!user?.id) return false;
      const current = planRef.current;
      const nextSteps: PlanSection[] = current.steps.map((s) =>
        s.key === key ? { key, done, detail } : s,
      );
      const optimistic: EmergencyPlan = { ...current, steps: nextSteps };
      setPlan(optimistic);
      setSaving(true);
      try {
        const saved = await savePlan(user.id, optimistic);
        setPlan(saved);
        return true;
      } catch {
        setPlan(current); // rollback
        return false;
      } finally {
        setSaving(false);
      }
    },
    [user?.id],
  );

  const toggleKitItem = useCallback(
    async (key: string, checked: boolean): Promise<boolean> => {
      if (!user?.id) return false;
      const current = planRef.current;
      const nextKit: KitItem[] = current.supplies_checklist.map((k) =>
        k.key === key ? { key, checked } : k,
      );
      const optimistic: EmergencyPlan = { ...current, supplies_checklist: nextKit };
      setPlan(optimistic); // optimistic
      setSaving(true);
      try {
        const saved = await savePlan(user.id, optimistic);
        setPlan(saved);
        return true;
      } catch {
        setPlan(current); // rollback
        return false;
      } finally {
        setSaving(false);
      }
    },
    [user?.id],
  );

  return { plan, loadState, saving, reload, saveSection, toggleKitItem };
}
