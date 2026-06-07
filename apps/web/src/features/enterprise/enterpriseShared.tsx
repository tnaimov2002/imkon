/**
 * Shared building blocks for the Enterprise feature screens:
 *  - useTenants: loads the current user's tenants once, with loading/error.
 *  - State components: Loading skeletons, error-with-retry, empty, pending.
 *  - TenantPicker: a real <select> to choose the active tenant.
 *
 * Every screen needs "which tenant am I acting on?" — this centralizes that so
 * the individual screens stay small and consistent.
 */
import { useCallback, useEffect, useState, type ReactNode, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { Select } from '@/components/ui/Select';
import { loadTenants, type Tenant } from './enterpriseApi';

const NS = 'enterprise';

/* ── Tenant loading hook ── */

export interface UseTenantsResult {
  tenants: Tenant[];
  loading: boolean;
  error: string | null;
  backendMissing: boolean;
  selectedId: string | null;
  setSelectedId: (id: string) => void;
  selected: Tenant | null;
  reload: () => Promise<void>;
}

export function useTenants(): UseTenantsResult {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backendMissing, setBackendMissing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await loadTenants();
    setTenants(result.data);
    setBackendMissing(result.backendMissing);
    setError(result.error);
    setSelectedId((prev) => {
      if (prev && result.data.some((t) => t.id === prev)) return prev;
      return result.data[0]?.id ?? null;
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const selected = tenants.find((t) => t.id === selectedId) ?? null;

  return {
    tenants,
    loading,
    error,
    backendMissing,
    selectedId,
    setSelectedId,
    selected,
    reload,
  };
}

/* ── Back button ── */

interface BackButtonProps {
  onBack: () => void;
}

export function BackButton({ onBack }: BackButtonProps) {
  const { t } = useTranslation(NS);
  return (
    <button className="ent-back" onClick={onBack} type="button">
      <ArrowLeft size={16} aria-hidden="true" /> {t('nav.back')}
    </button>
  );
}

/* ── Screen heading (focusable for focus management) ── */

interface ScreenHeadingProps {
  headingRef?: RefObject<HTMLHeadingElement> | undefined;
  emoji?: string | undefined;
  children: ReactNode;
}

export function ScreenHeading({ headingRef, emoji, children }: ScreenHeadingProps) {
  return (
    <h1
      ref={headingRef}
      tabIndex={-1}
      className="ent-section-title"
      style={{ fontSize: '1.3rem', marginBottom: '1rem', outline: 'none' }}
    >
      {emoji ? <span aria-hidden="true">{emoji} </span> : null}
      {children}
    </h1>
  );
}

/* ── State components ── */

export function LoadingBlock() {
  const { t } = useTranslation(NS);
  return (
    <div role="status" aria-live="polite" className="ent-state">
      <div className="ent-state-icon" aria-hidden="true">
        ⏳
      </div>
      <div className="ent-state-desc">{t('common.loading')}</div>
    </div>
  );
}

interface ErrorBlockProps {
  message: string;
  onRetry: () => void;
}

export function ErrorBlock({ message, onRetry }: ErrorBlockProps) {
  const { t } = useTranslation(NS);
  return (
    <div role="alert" className="ent-state ent-state-error">
      <div className="ent-state-icon" aria-hidden="true">
        ⚠️
      </div>
      <div className="ent-state-title">{t('common.errorTitle')}</div>
      <div className="ent-state-desc">{message}</div>
      <button className="ent-btn ent-btn-outline" onClick={onRetry} type="button">
        {t('common.retry')}
      </button>
    </div>
  );
}

interface PendingBlockProps {
  title: string;
  desc: string;
}

/** Honest "pending configuration" state for unconnected external integrations. */
export function PendingBlock({ title, desc }: PendingBlockProps) {
  return (
    <div role="status" className="ent-state ent-state-pending">
      <div className="ent-state-icon" aria-hidden="true">
        🔧
      </div>
      <div className="ent-state-title">{title}</div>
      <div className="ent-state-desc">{desc}</div>
    </div>
  );
}

interface EmptyTenantsProps {
  onCreate: () => void;
}

export function EmptyTenants({ onCreate }: EmptyTenantsProps) {
  const { t } = useTranslation(NS);
  return (
    <div className="ent-state">
      <div className="ent-state-icon" aria-hidden="true">
        🏢
      </div>
      <div className="ent-state-title">{t('common.noTenantTitle')}</div>
      <div className="ent-state-desc">{t('common.noTenantDesc')}</div>
      <button className="ent-btn ent-btn-primary" onClick={onCreate} type="button">
        {t('common.createFirstTenant')}
      </button>
    </div>
  );
}

/* ── Tenant picker ── */

interface TenantPickerProps {
  tenants: Tenant[];
  selectedId: string;
  onChange: (id: string) => void;
}

export function TenantPicker({ tenants, selectedId, onChange }: TenantPickerProps) {
  const { t } = useTranslation(NS);
  if (tenants.length <= 1) return null;
  return (
    <div style={{ marginBottom: '1rem', maxWidth: 360 }}>
      <Select
        label={t('common.selectTenant')}
        value={selectedId}
        onChange={(e) => onChange(e.target.value)}
        options={tenants.map((tn) => ({ value: tn.id, label: tn.name }))}
      />
    </div>
  );
}
