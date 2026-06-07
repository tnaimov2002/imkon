/**
 * EmbedWidgetsPage — manage embeddable IMKON widgets.
 *
 * REAL behavior end to end:
 *   - CRUD over public.embed_configs (user-scoped via RLS), see embedWidgetsApi.
 *   - Create a widget config (widget_type + jsonb config); the DB mints a real
 *     public_key. Configure (theme/size/limit/lang), toggle active, delete
 *     (confirm Dialog).
 *   - Embed snippet shows the REAL public_key (preview-only, honestly labelled —
 *     no public serving endpoint deployed yet).
 *   - Live preview renders REAL public content (vacancies/events/courses/
 *     campaigns) from the database.
 *   - Analytics: honest "no data until widgets are served" empty state.
 *   - Partner CTA: real partnership-inquiry-submit edge function.
 *
 * Skeleton / error / empty / auth states are all explicit. No fabricated data.
 */
import { useCallback, useEffect, useMemo, useState, type ElementType } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Code2, Plus, Eye, Settings, BarChart3, Shield, ExternalLink,
  Trash2, Power, PowerOff, Sparkles, Loader2, AlertCircle,
  Briefcase, Calendar, GraduationCap, HeartHandshake, Accessibility,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/AuthProvider';
import { cn } from '@/lib/utils';
import {
  WIDGET_TYPES, DEFAULT_CONFIG, listMyConfigs, createConfig, updateConfig,
  deleteConfig, widgetConfigSchema,
  type WidgetType, type WidgetConfig, type EmbedConfig,
} from './embedWidgetsApi';
import { WidgetLivePreview } from './WidgetLivePreview';
import { EmbedSnippetPanel } from './EmbedSnippetPanel';
import { PartnerInquiryDialog } from './PartnerInquiryDialog';
import './embed-widgets.css';

const WIDGET_ICONS: Record<WidgetType, ElementType> = {
  vacancies: Briefcase,
  events: Calendar,
  courses: GraduationCap,
  campaigns: HeartHandshake,
  'accessibility-checker': Accessibility,
};

export function EmbedWidgetsPage() {
  const { t } = useTranslation('embed-widgets');
  const { user, isLoading: authLoading } = useAuth();

  const [configs, setConfigs] = useState<EmbedConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Create form state.
  const [newType, setNewType] = useState<WidgetType>('vacancies');
  const [creating, setCreating] = useState(false);

  // Delete confirmation.
  const deleteDialog = useDialog();
  const [pendingDelete, setPendingDelete] = useState<EmbedConfig | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Partner inquiry dialog.
  const partnerDialog = useDialog();

  // Per-config config-edit working copy (theme/size/limit/lang).
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const rows = await listMyConfigs(user.id);
      setConfigs(rows);
      setSelectedId((prev) => prev ?? rows[0]?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.load'));
    } finally {
      setLoading(false);
    }
  }, [user?.id, t]);

  useEffect(() => {
    if (user?.id) void load();
  }, [user?.id, load]);

  const selected = useMemo(
    () => configs.find((c) => c.id === selectedId) ?? null,
    [configs, selectedId],
  );

  const handleCreate = async () => {
    if (!user?.id) return;
    setCreating(true);
    try {
      const config = widgetConfigSchema.parse({ ...DEFAULT_CONFIG });
      const created = await createConfig({ userId: user.id, widgetType: newType, config });
      setConfigs((prev) => [created, ...prev]);
      setSelectedId(created.id);
      toast.success(t('toasts.created'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('errors.create'));
    } finally {
      setCreating(false);
    }
  };

  const handleConfigChange = async (config: EmbedConfig, patch: Partial<WidgetConfig>) => {
    setSavingId(config.id);
    const nextConfig = { ...config.config, ...patch };
    try {
      const updated = await updateConfig(config.id, { config: nextConfig });
      setConfigs((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      toast.success(t('toasts.saved'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('errors.update'));
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleActive = async (config: EmbedConfig) => {
    setSavingId(config.id);
    try {
      const updated = await updateConfig(config.id, { isActive: !config.is_active });
      setConfigs((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      toast.success(updated.is_active ? t('toasts.enabled') : t('toasts.disabled'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('errors.update'));
    } finally {
      setSavingId(null);
    }
  };

  const askDelete = (config: EmbedConfig) => {
    setPendingDelete(config);
    deleteDialog.open();
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteConfig(pendingDelete.id);
      setConfigs((prev) => prev.filter((c) => c.id !== pendingDelete.id));
      if (selectedId === pendingDelete.id) setSelectedId(null);
      toast.success(t('toasts.deleted'));
      deleteDialog.close();
      setPendingDelete(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('errors.delete'));
    } finally {
      setDeleting(false);
    }
  };

  /* ── Auth gate ── */
  if (authLoading) {
    return (
      <div className="space-y-6 max-w-5xl">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-5xl">
        <div className="ew-auth-gate" role="status">
          <Shield className="h-10 w-10" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
          <h1 className="text-xl font-bold" style={{ color: 'var(--theme-text)' }}>{t('auth.title')}</h1>
          <p style={{ color: 'var(--theme-text-secondary)' }}>{t('auth.description')}</p>
        </div>
      </div>
    );
  }

  const typeOptions = WIDGET_TYPES.map((wt) => ({
    value: wt,
    label: t(`types.${wt}.name`),
  }));

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <Code2 className="h-7 w-7" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
          {t('title')}
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          {t('subtitle')}
        </p>
      </div>

      {/* Create */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
            <Plus className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
            {t('create.title')}
          </h2>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="flex-1">
              <Select
                label={t('create.typeLabel')}
                options={typeOptions}
                value={newType}
                onChange={(e) => setNewType(e.target.value as WidgetType)}
              />
            </div>
            <Button onClick={handleCreate} isLoading={creating}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t('create.button')}
            </Button>
          </div>
          <p className="text-xs mt-2" style={{ color: 'var(--theme-text-muted)' }}>
            {t(`types.${newType}.description`)}
          </p>
        </CardContent>
      </Card>

      {/* Config list */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('list.title')}</h2>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : error ? (
            <div className="ew-state" role="alert">
              <AlertCircle className="h-6 w-6 text-red-500" aria-hidden="true" />
              <p style={{ color: 'var(--theme-text-secondary)' }}>{error}</p>
              <Button variant="outline" size="sm" onClick={load}>{t('list.retry')}</Button>
            </div>
          ) : configs.length === 0 ? (
            <div className="ew-state">
              <Code2 className="h-8 w-8" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
              <p style={{ color: 'var(--theme-text-secondary)' }}>{t('list.empty')}</p>
            </div>
          ) : (
            <ul className="ew-config-list">
              {configs.map((config) => {
                const Icon = WIDGET_ICONS[config.widget_type];
                const isSelected = config.id === selectedId;
                const isSaving = savingId === config.id;
                return (
                  <li key={config.id}>
                    <div
                      className={cn('ew-config-row', isSelected && 'ew-config-row--selected')}
                    >
                      <button
                        type="button"
                        className="ew-config-main"
                        onClick={() => setSelectedId(config.id)}
                        aria-pressed={isSelected}
                        aria-label={t('list.select', { name: t(`types.${config.widget_type}.name`) })}
                      >
                        <Icon className="h-5 w-5 shrink-0" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                        <div className="ew-config-info">
                          <div className="ew-config-name">{t(`types.${config.widget_type}.name`)}</div>
                          <div className="ew-config-meta">
                            <code>{config.public_key.slice(0, 10)}…</code>
                          </div>
                        </div>
                      </button>
                      <div className="ew-config-actions">
                        <Badge variant={config.is_active ? 'success' : 'default'}>
                          {config.is_active ? t('list.active') : t('list.inactive')}
                        </Badge>
                        <button
                          type="button"
                          className="ew-icon-btn"
                          onClick={() => handleToggleActive(config)}
                          disabled={isSaving}
                          aria-label={config.is_active ? t('list.disable') : t('list.enable')}
                          title={config.is_active ? t('list.disable') : t('list.enable')}
                        >
                          {isSaving ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : config.is_active ? (
                            <PowerOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Power className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          className="ew-icon-btn ew-icon-btn--danger"
                          onClick={() => askDelete(config)}
                          aria-label={t('list.delete')}
                          title={t('list.delete')}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Configure + Preview + Snippet for the selected config */}
      {selected && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Live preview */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Eye className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('preview.title')}</h2>
              </div>
            </CardHeader>
            <CardContent>
              <div className="ew-preview-stage" data-theme={selected.config.theme}>
                <WidgetLivePreview widgetType={selected.widget_type} config={selected.config} />
              </div>
            </CardContent>
          </Card>

          {/* Configure + snippet */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Settings className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('configure.title')}</h2>
                {savingId === selected.id && (
                  <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Input
                  label={t('configure.titleField')}
                  value={selected.config.title ?? ''}
                  placeholder={t(`types.${selected.widget_type}.name`)}
                  onChange={(e) => {
                    const value = e.target.value;
                    setConfigs((prev) =>
                      prev.map((c) =>
                        c.id === selected.id ? { ...c, config: { ...c.config, title: value } } : c,
                      ),
                    );
                  }}
                  onBlur={(e) => handleConfigChange(selected, { title: e.target.value })}
                />
                <Select
                  label={t('configure.theme')}
                  options={[
                    { value: 'light', label: t('configure.themeLight') },
                    { value: 'dark', label: t('configure.themeDark') },
                    { value: 'auto', label: t('configure.themeAuto') },
                  ]}
                  value={selected.config.theme}
                  onChange={(e) => handleConfigChange(selected, { theme: e.target.value as WidgetConfig['theme'] })}
                />
                <Select
                  label={t('configure.size')}
                  options={[
                    { value: 'small', label: t('configure.sizeSmall') },
                    { value: 'medium', label: t('configure.sizeMedium') },
                    { value: 'large', label: t('configure.sizeLarge') },
                    { value: 'responsive', label: t('configure.sizeResponsive') },
                  ]}
                  value={selected.config.size}
                  onChange={(e) => handleConfigChange(selected, { size: e.target.value as WidgetConfig['size'] })}
                />
                {selected.widget_type !== 'accessibility-checker' && (
                  <Select
                    label={t('configure.limit')}
                    options={[1, 3, 5, 8, 10].map((n) => ({ value: String(n), label: String(n) }))}
                    value={String(selected.config.limit)}
                    onChange={(e) => handleConfigChange(selected, { limit: Number(e.target.value) })}
                  />
                )}
                <Select
                  label={t('configure.lang')}
                  options={[
                    { value: 'uz', label: "O'zbekcha" },
                    { value: 'uz-cyrl', label: 'Ўзбекча' },
                    { value: 'ru', label: 'Русский' },
                    { value: 'en', label: 'English' },
                  ]}
                  value={selected.config.lang}
                  onChange={(e) => handleConfigChange(selected, { lang: e.target.value as WidgetConfig['lang'] })}
                />

                <EmbedSnippetPanel publicKey={selected.public_key} />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Analytics (honest empty) + Partner CTA */}
      <div className="grid sm:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('analytics.title')}</h2>
            </div>
          </CardHeader>
          <CardContent>
            <div className="ew-analytics-empty" role="status">
              <BarChart3 className="h-8 w-8" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
              <p className="text-sm font-medium" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('analytics.emptyTitle')}
              </p>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                {t('analytics.emptyHint')}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('partner.cardTitle')}</h2>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm mb-4" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('partner.cardDescription')}
            </p>
            <Button variant="outline" className="w-full" onClick={partnerDialog.open}>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              {t('partner.cta')}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Delete confirmation */}
      <Dialog
        isOpen={deleteDialog.isOpen}
        onClose={() => { if (!deleting) { deleteDialog.close(); setPendingDelete(null); } }}
        title={t('deleteDialog.title')}
        description={t('deleteDialog.description')}
        size="sm"
      >
        <div className="space-y-4">
          {pendingDelete && (
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('deleteDialog.confirm', { name: t(`types.${pendingDelete.widget_type}.name`) })}
            </p>
          )}
          <div className="flex gap-3 justify-end">
            <Button
              variant="ghost"
              onClick={() => { deleteDialog.close(); setPendingDelete(null); }}
              disabled={deleting}
            >
              {t('deleteDialog.cancel')}
            </Button>
            <Button variant="destructive" onClick={confirmDelete} isLoading={deleting}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {t('deleteDialog.delete')}
            </Button>
          </div>
        </div>
      </Dialog>

      <PartnerInquiryDialog isOpen={partnerDialog.isOpen} onClose={partnerDialog.close} />
    </div>
  );
}
