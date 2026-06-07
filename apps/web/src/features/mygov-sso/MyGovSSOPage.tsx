import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Globe, Shield, Unlink, RefreshCw, CheckCircle2, Clock,
  FileText, ChevronRight, AlertTriangle, Building2,
  ArrowRight, History, ShieldCheck, RotateCcw,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { Skeleton } from '@/components/ui/Skeleton';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  loadBinding, startLink, syncProfile, unlinkBinding,
  loadServices, loadActiveApplications, startApplication,
  type MyGovBinding, type GovService, type ActiveApplication,
} from './mygovApi';

const NS = 'mygov-sso';
const DOCUMENTS_ROUTE = '/dashboard/documents';

/** Resolve a localized name from a {uz,ru,en} jsonb map, falling back sensibly. */
function localizedName(
  name: Record<string, string> | null | undefined,
  lang: string,
): string {
  if (!name) return '';
  // uz-cyrl content is stored under 'uz' in doc_templates; fall back uz→en.
  const key = lang === 'uz-cyrl' ? 'uz' : lang;
  return name[key] ?? name.uz ?? name.en ?? Object.values(name)[0] ?? '';
}

/* ── SSO Connection Section ── */
interface ConnectionProps {
  binding: MyGovBinding | null;
  onChanged: () => void;
}

function MyGovConnection({ binding, onChanged }: ConnectionProps) {
  const { t } = useTranslation(NS);
  const { user } = useAuth();
  const unlinkDialog = useDialog();
  const [linking, setLinking] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [unlinking, setUnlinking] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  // Honest, explicit status note for assistive tech (aria-live).
  const [statusNote, setStatusNote] = useState('');

  const status = binding?.status ?? null;
  const isLinked = status === 'linked';
  const isPending = status === 'pending';
  const isRevoked = status === 'revoked';
  const CONFIRM_WORD = t('unlink.confirm_word');

  const handleLink = useCallback(async () => {
    if (!user?.id) return;
    setLinking(true);
    setStatusNote(t('status.linking'));
    try {
      const result = await startLink(user.id);
      if (result.configured && result.authorizeUrl) {
        // Real OAuth2/OIDC handoff: redirect to the government IdP.
        setStatusNote(t('status.redirecting'));
        window.location.assign(result.authorizeUrl);
        return;
      }
      // Unconfigured: honest pending state was persisted.
      setStatusNote(t('status.pending_created'));
      toast.info(t('link.pending_toast'));
      onChanged();
    } catch {
      setStatusNote(t('status.link_error'));
      toast.error(t('link.error'));
    } finally {
      setLinking(false);
    }
  }, [user?.id, t, onChanged]);

  const handleSync = useCallback(async () => {
    setSyncing(true);
    setStatusNote(t('status.syncing'));
    try {
      const result = await syncProfile();
      if (!result.configured) {
        setStatusNote(t('status.sync_unconfigured'));
        toast.info(t('sync.unconfigured'));
        return;
      }
      if (result.synced) {
        setStatusNote(t('status.synced'));
        toast.success(t('sync.success'));
        onChanged();
      } else {
        setStatusNote(t('status.sync_error'));
        toast.error(t('sync.error'));
      }
    } catch {
      setStatusNote(t('status.sync_error'));
      toast.error(t('sync.error'));
    } finally {
      setSyncing(false);
    }
  }, [t, onChanged]);

  const handleUnlink = useCallback(async () => {
    if (!binding) return;
    setUnlinking(true);
    setStatusNote(t('status.unlinking'));
    try {
      await unlinkBinding(binding.id);
      setStatusNote(t('status.unlinked'));
      toast.success(t('unlink.success'));
      unlinkDialog.close();
      setConfirmText('');
      onChanged();
    } catch {
      setStatusNote(t('status.unlink_error'));
      toast.error(t('unlink.error'));
    } finally {
      setUnlinking(false);
    }
  }, [binding, t, unlinkDialog, onChanged]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700">
            <Globe className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('connection.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {isLinked
                ? t('connection.linked_subtitle')
                : isPending
                  ? t('connection.pending_subtitle')
                  : t('connection.unlinked_subtitle')}
            </p>
          </div>
          <Badge
            variant={isLinked ? 'success' : isPending ? 'warning' : 'default'}
            size="sm"
            className="ml-auto"
          >
            {isLinked
              ? t('connection.badge_linked')
              : isPending
                ? t('connection.badge_pending')
                : t('connection.badge_unlinked')}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* aria-live status region — announces async link/sync/unlink results. */}
        <div role="status" aria-live="polite" className="sr-only">
          {statusNote}
        </div>

        {isLinked && binding ? (
          <div className="space-y-4">
            {/* Connection Info — values from the real binding record */}
            <div
              className="p-4 rounded-xl"
              style={{ background: 'var(--theme-surface-2)', border: '1px solid var(--theme-border)' }}
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t('connection.mygov_id')}</div>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                    {binding.masked_subject ?? t('connection.id_hidden')}
                  </div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t('connection.linked_at')}</div>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                    {new Date(binding.linked_at).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t('connection.last_sync')}</div>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                    {binding.last_sync_at
                      ? new Date(binding.last_sync_at).toLocaleString()
                      : t('connection.never_synced')}
                  </div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t('connection.consent')}</div>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                    {binding.consent_scopes.length > 0
                      ? binding.consent_scopes.join(', ')
                      : t('connection.no_consent')}
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleSync} isLoading={syncing} disabled={syncing || unlinking}>
                {!syncing && <RefreshCw className="h-4 w-4" aria-hidden="true" />}
                {syncing ? t('actions.syncing') : t('actions.sync')}
              </Button>
              <Button
                variant="outline"
                onClick={unlinkDialog.open}
                disabled={syncing || unlinking}
              >
                <Unlink className="h-4 w-4" aria-hidden="true" /> {t('actions.unlink')}
              </Button>
            </div>
          </div>
        ) : isPending ? (
          // Honest pending state: explicitly NOT linked.
          <div className="space-y-4">
            <div
              className="p-4 rounded-xl flex items-start gap-3"
              style={{ background: 'var(--theme-surface-2)', border: '1px solid var(--theme-border)' }}
            >
              <Clock className="h-5 w-5 shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
              <div className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
                  {t('pending.title')}
                </p>
                <p>{t('pending.body')}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleLink} isLoading={linking} disabled={linking}>
                {!linking && <RefreshCw className="h-4 w-4" aria-hidden="true" />}
                {t('actions.retry_link')}
              </Button>
              <Button
                variant="outline"
                onClick={() => binding && unlinkBinding(binding.id).then(onChanged)}
              >
                <Unlink className="h-4 w-4" aria-hidden="true" /> {t('actions.cancel_pending')}
              </Button>
            </div>
          </div>
        ) : (
          // Not linked (no row, or revoked)
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center mx-auto">
              <Globe className="h-8 w-8 text-blue-600" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-semibold" style={{ color: 'var(--theme-text)' }}>
                {isRevoked ? t('unlinked.revoked_title') : t('unlinked.title')}
              </h3>
              <p className="text-sm mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('unlinked.body')}
              </p>
            </div>
            <Button onClick={handleLink} isLoading={linking} disabled={linking} className="px-8">
              {!linking && <Globe className="h-4 w-4" aria-hidden="true" />}
              {t('actions.link')}
            </Button>
          </div>
        )}
      </CardContent>

      {/* Typed-confirmation unlink dialog */}
      <Dialog
        isOpen={unlinkDialog.isOpen}
        onClose={() => { unlinkDialog.close(); setConfirmText(''); }}
        title={t('unlink.dialog_title')}
        description={t('unlink.dialog_desc')}
        size="md"
      >
        <div className="space-y-4">
          <div
            className="p-3 rounded-lg flex items-start gap-2 text-sm"
            style={{ background: 'var(--theme-surface-2)' }}
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
            <span style={{ color: 'var(--theme-text-secondary)' }}>{t('unlink.warning')}</span>
          </div>
          <Input
            id="unlink-confirm"
            label={t('unlink.type_to_confirm', { word: CONFIRM_WORD })}
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={CONFIRM_WORD}
            autoComplete="off"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { unlinkDialog.close(); setConfirmText(''); }}>
              {t('unlink.cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={handleUnlink}
              isLoading={unlinking}
              disabled={confirmText.trim() !== CONFIRM_WORD || unlinking}
            >
              <Unlink className="h-4 w-4" aria-hidden="true" /> {t('unlink.confirm')}
            </Button>
          </div>
        </div>
      </Dialog>
    </Card>
  );
}

/* ── Government Services Portal (real doc_templates) ── */
interface ServicesProps {
  services: GovService[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

function GovernmentServicesPortal({ services, loading, error, onRetry }: ServicesProps) {
  const { t, i18n } = useTranslation(NS);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [starting, setStarting] = useState<string | null>(null);

  const handleStart = useCallback(async (templateId: string) => {
    if (!user?.id) return;
    setStarting(templateId);
    try {
      await startApplication(user.id, templateId);
      toast.success(t('services.application_started'));
      navigate(DOCUMENTS_ROUTE);
    } catch {
      toast.error(t('services.application_error'));
    } finally {
      setStarting(null);
    }
  }, [user?.id, t, navigate]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50">
            <Building2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('services.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('services.subtitle')}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8" role="alert">
            <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('services.load_error')}
            </p>
            <Button variant="outline" onClick={onRetry}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t('common.retry')}
            </Button>
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-8">
            <Building2 className="h-10 w-10 text-gray-300 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
              {t('services.empty')}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {services.map((service) => {
              const expanded = selectedService === service.id;
              const panelId = `service-panel-${service.id}`;
              return (
                <div key={service.id}>
                  <button
                    onClick={() => setSelectedService(expanded ? null : service.id)}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    className="w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] min-h-[44px]"
                    style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                        {localizedName(service.name, i18n.language)}
                      </div>
                      {service.source_agency && (
                        <div className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                          {service.source_agency}
                        </div>
                      )}
                    </div>
                    {service.is_verified_official && (
                      <Badge variant="success" size="sm">{t('services.official')}</Badge>
                    )}
                    <ChevronRight
                      className="h-4 w-4 shrink-0 transition-transform"
                      style={{
                        color: 'var(--theme-text-muted)',
                        transform: expanded ? 'rotate(90deg)' : 'none',
                      }}
                      aria-hidden="true"
                    />
                  </button>

                  {expanded && (
                    <div
                      id={panelId}
                      className="mt-2 p-4 rounded-xl border"
                      style={{ borderColor: 'var(--theme-primary)', background: 'var(--theme-primary-light)' }}
                    >
                      <h3 className="font-semibold text-sm mb-2" style={{ color: 'var(--theme-text)' }}>
                        {localizedName(service.name, i18n.language)}
                      </h3>
                      {service.processing_time_days != null && (
                        <div className="flex items-center gap-2 text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('services.processing_time', { days: service.processing_time_days })}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>
                        <CheckCircle2 className="h-3.5 w-3.5 text-green-600" aria-hidden="true" />
                        <span>{t('services.prefill_note')}</span>
                      </div>
                      <Button
                        onClick={() => handleStart(service.id)}
                        isLoading={starting === service.id}
                        disabled={starting === service.id}
                      >
                        {starting !== service.id && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                        {t('services.start_application')}
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Active Government Applications (real doc_user_forms) ── */
interface ApplicationsProps {
  applications: ActiveApplication[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

function ActiveApplications({ applications, loading, error, onRetry }: ApplicationsProps) {
  const { t, i18n } = useTranslation(NS);
  const navigate = useNavigate();

  const statusBadge = (status: string): 'success' | 'warning' | 'info' | 'default' => {
    if (status === 'approved' || status === 'completed') return 'success';
    if (status === 'submitted' || status === 'reviewing') return 'info';
    if (status === 'draft') return 'default';
    return 'warning';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-50">
            <Clock className="h-5 w-5 text-amber-600" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('applications.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('applications.subtitle')}
            </p>
          </div>
          {!loading && !error && applications.length > 0 && (
            <Badge variant="info" size="sm" className="ml-auto">
              {t('applications.count', { count: applications.length })}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            {[0, 1].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8" role="alert">
            <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('applications.load_error')}
            </p>
            <Button variant="outline" onClick={onRetry}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t('common.retry')}
            </Button>
          </div>
        ) : applications.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="h-10 w-10 text-gray-300 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
              {t('applications.empty')}
            </p>
            <Button className="mt-3" variant="outline" onClick={() => navigate(DOCUMENTS_ROUTE)}>
              <FileText className="h-4 w-4" aria-hidden="true" /> {t('applications.go_documents')}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <div
                key={app.id}
                className="p-4 rounded-xl border"
                style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4 text-blue-500" aria-hidden="true" />
                  <span className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                    {localizedName(app.template_name, i18n.language) || t('applications.untitled')}
                  </span>
                  <Badge variant={statusBadge(app.status)} size="sm" className="ml-auto">
                    {t(`applications.status.${app.status}`, { defaultValue: app.status })}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {app.submission_reference && (
                    <div>
                      <span style={{ color: 'var(--theme-text-muted)' }}>{t('applications.reference')} </span>
                      <span className="font-mono" style={{ color: 'var(--theme-text)' }}>{app.submission_reference}</span>
                    </div>
                  )}
                  <div>
                    <span style={{ color: 'var(--theme-text-muted)' }}>
                      {app.submitted_at ? `${t('applications.submitted')} ` : `${t('applications.created')} `}
                    </span>
                    <span style={{ color: 'var(--theme-text)' }}>
                      {new Date(app.submitted_at ?? app.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                {app.source_agency && (
                  <div className="mt-2 flex items-center gap-1 text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                    <History className="h-3 w-3" aria-hidden="true" /> {app.source_agency}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Main Page ── */
export function MyGovSSOPage() {
  const { t } = useTranslation(NS);
  const { user, isLoading: authLoading } = useAuth();

  const [binding, setBinding] = useState<MyGovBinding | null>(null);
  const [bindingLoading, setBindingLoading] = useState(true);
  const [bindingError, setBindingError] = useState(false);

  const [services, setServices] = useState<GovService[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState(false);

  const [applications, setApplications] = useState<ActiveApplication[]>([]);
  const [appsLoading, setAppsLoading] = useState(true);
  const [appsError, setAppsError] = useState(false);

  const mountedRef = useRef(true);
  useEffect(() => () => { mountedRef.current = false; }, []);

  const refreshBinding = useCallback(async () => {
    if (!user?.id) return;
    setBindingLoading(true);
    setBindingError(false);
    try {
      const result = await loadBinding();
      if (mountedRef.current) setBinding(result);
    } catch {
      if (mountedRef.current) setBindingError(true);
    } finally {
      if (mountedRef.current) setBindingLoading(false);
    }
  }, [user?.id]);

  const refreshServices = useCallback(async () => {
    setServicesLoading(true);
    setServicesError(false);
    try {
      const result = await loadServices();
      if (mountedRef.current) setServices(result);
    } catch {
      if (mountedRef.current) setServicesError(true);
    } finally {
      if (mountedRef.current) setServicesLoading(false);
    }
  }, []);

  const refreshApplications = useCallback(async () => {
    if (!user?.id) return;
    setAppsLoading(true);
    setAppsError(false);
    try {
      const result = await loadActiveApplications();
      if (mountedRef.current) setApplications(result);
    } catch {
      if (mountedRef.current) setAppsError(true);
    } finally {
      if (mountedRef.current) setAppsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (authLoading) return;
    refreshBinding();
    refreshServices();
    refreshApplications();
  }, [authLoading, refreshBinding, refreshServices, refreshApplications]);

  const onBindingChanged = useCallback(() => {
    refreshBinding();
    refreshApplications();
  }, [refreshBinding, refreshApplications]);

  const benefits = useMemo(
    () => [
      { key: 'fast', label: t('benefits.fast'), desc: t('benefits.fast_desc') },
      { key: 'verified', label: t('benefits.verified'), desc: t('benefits.verified_desc') },
      { key: 'prefilled', label: t('benefits.prefilled'), desc: t('benefits.prefilled_desc') },
      { key: 'secure', label: t('benefits.secure'), desc: t('benefits.secure_desc') },
    ],
    [t],
  );

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <Globe className="h-7 w-7 text-blue-600" aria-hidden="true" />
          {t('page.title')}
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          {t('page.subtitle')}
        </p>
      </div>

      {/* Benefits */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {benefits.map((b) => (
          <div
            key={b.key}
            className="p-4 rounded-xl border"
            style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
          >
            <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{b.label}</div>
            <div className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{b.desc}</div>
          </div>
        ))}
      </div>

      {/* MyGov Connection */}
      {bindingLoading ? (
        <Card><CardContent className="py-8"><Skeleton className="h-40 w-full rounded-xl" /></CardContent></Card>
      ) : bindingError ? (
        <Card>
          <CardContent className="py-8">
            <div className="text-center" role="alert">
              <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('connection.load_error')}</p>
              <Button variant="outline" onClick={refreshBinding}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t('common.retry')}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <MyGovConnection binding={binding} onChanged={onBindingChanged} />
      )}

      {/* Government Services */}
      <GovernmentServicesPortal
        services={services}
        loading={servicesLoading}
        error={servicesError}
        onRetry={refreshServices}
      />

      {/* Active Applications */}
      <ActiveApplications
        applications={applications}
        loading={appsLoading}
        error={appsError}
        onRetry={refreshApplications}
      />

      {/* Accessibility Note */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('a11y_note.title')}</p>
              <p>{t('a11y_note.body')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security note: tokens server-side, IDs masked */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('security_note.title')}</p>
              <p>{t('security_note.body')}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
