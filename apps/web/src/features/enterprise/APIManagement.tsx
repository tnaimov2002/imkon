import { useCallback, useEffect, useState, type FormEvent, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Plus, Copy, Check, Trash2, Ban } from 'lucide-react';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import {
  loadApiKeys,
  createApiKey,
  revokeApiKey,
  deleteApiKey,
  loadWebhooks,
  createWebhook,
  toggleWebhook,
  deleteWebhook,
  createApiKeySchema,
  createWebhookSchema,
  type ApiKey,
  type Webhook,
  type CreateApiKeyInput,
  type CreatedApiKey,
} from './enterpriseApi';
import {
  useTenants,
  BackButton,
  ScreenHeading,
  LoadingBlock,
  ErrorBlock,
  EmptyTenants,
  TenantPicker,
  PendingBlock,
} from './enterpriseShared';

const NS = 'enterprise';

interface Props {
  headingRef?: RefObject<HTMLHeadingElement>;
  onBack: () => void;
}

const WEBHOOK_EVENTS = ['user.created', 'form.submitted', 'training.completed', 'application.updated'] as const;

export function APIManagement({ headingRef, onBack }: Props) {
  const { t } = useTranslation(NS);
  const { tenants, loading, error, backendMissing, selectedId, setSelectedId, selected, reload } = useTenants();

  return (
    <div>
      <BackButton onBack={onBack} />
      <ScreenHeading headingRef={headingRef} emoji="🔌">
        {t('api.title')}
      </ScreenHeading>

      {loading ? (
        <LoadingBlock />
      ) : error ? (
        <ErrorBlock message={backendMissing ? t('common.backendMissing') : t('dashboard.loadError')} onRetry={() => void reload()} />
      ) : tenants.length === 0 ? (
        <EmptyTenants onCreate={onBack} />
      ) : selected ? (
        <>
          <TenantPicker tenants={tenants} selectedId={selectedId ?? ''} onChange={setSelectedId} />
          <ApiKeysSection tenantId={selected.id} />
          <UsageSection />
          <WebhooksSection tenantId={selected.id} />
        </>
      ) : null}
    </div>
  );
}

/* ═══ API keys ═══ */

function ApiKeysSection({ tenantId }: { tenantId: string }) {
  const { t } = useTranslation(NS);
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backendMissing, setBackendMissing] = useState(false);

  const createDialog = useDialog();
  const [revealed, setRevealed] = useState<CreatedApiKey | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{ key: ApiKey; mode: 'revoke' | 'delete' } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await loadApiKeys(tenantId);
    setKeys(result.data);
    setBackendMissing(result.backendMissing);
    setError(result.error);
    setLoading(false);
  }, [tenantId]);

  useEffect(() => {
    void load();
  }, [load]);

  const onCreated = (created: CreatedApiKey) => {
    createDialog.close();
    setRevealed(created);
    void load();
  };

  return (
    <section className="ent-section" aria-labelledby="ent-keys-heading">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <h2 id="ent-keys-heading" className="ent-section-title" style={{ fontSize: '0.95rem', marginBottom: 0 }}>
          <span aria-hidden="true">🔑 </span>
          {t('api.keysTitle')}
        </h2>
        <button className="ent-btn ent-btn-outline" onClick={createDialog.open} type="button" style={{ fontSize: '0.78rem' }}>
          <Plus size={15} aria-hidden="true" /> {t('api.newKey')}
        </button>
      </div>

      {loading ? (
        <LoadingBlock />
      ) : error ? (
        <ErrorBlock message={backendMissing ? t('common.backendMissing') : t('api.loadError')} onRetry={() => void load()} />
      ) : keys.length === 0 ? (
        <div className="ent-state">
          <div className="ent-state-icon" aria-hidden="true">🔑</div>
          <div className="ent-state-desc">{t('api.noKeys')}</div>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {keys.map((k) => {
            const isActive = k.is_active !== false;
            return (
              <li
                key={k.id}
                style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}
              >
                <div
                  style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--ent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.7rem', flexShrink: 0 }}
                  aria-hidden="true"
                >
                  🔑
                </div>
                <div style={{ flex: 1, minWidth: 140 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{k.name}</div>
                  <div style={{ fontSize: '0.68rem', color: '#6b7280', fontFamily: 'monospace' }}>{k.key_prefix}</div>
                  <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>
                    {k.environment} · {t('api.created')}: {new Date(k.created_at).toLocaleDateString()}
                  </div>
                </div>
                <span
                  style={{ fontSize: '0.65rem', fontWeight: 600, padding: '0.1rem 0.4rem', borderRadius: 6, background: isActive ? '#d1fae5' : '#fee2e2', color: isActive ? '#065f46' : '#991b1b' }}
                >
                  {isActive ? t('common.active') : t('api.revoked')}
                </span>
                {isActive && (
                  <button
                    className="ent-btn ent-btn-outline"
                    type="button"
                    onClick={() => setConfirmTarget({ key: k, mode: 'revoke' })}
                    style={{ fontSize: '0.7rem', padding: '0.35rem 0.6rem', minHeight: 36 }}
                  >
                    <Ban size={13} aria-hidden="true" /> {t('api.revoke')}
                  </button>
                )}
                <button
                  className="ent-btn ent-btn-outline"
                  type="button"
                  onClick={() => setConfirmTarget({ key: k, mode: 'delete' })}
                  aria-label={`${t('api.delete')} ${k.name}`}
                  style={{ fontSize: '0.7rem', padding: '0.35rem 0.6rem', minHeight: 36, color: '#991b1b', borderColor: '#fca5a5' }}
                >
                  <Trash2 size={13} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Create-key dialog */}
      <Dialog
        isOpen={createDialog.isOpen}
        onClose={createDialog.close}
        title={t('api.create.title')}
        description={t('api.create.description')}
        size="md"
      >
        <CreateKeyForm tenantId={tenantId} onCreated={onCreated} onCancel={createDialog.close} />
      </Dialog>

      {/* One-time secret reveal dialog */}
      <RevealKeyDialog created={revealed} onClose={() => setRevealed(null)} />

      {/* Revoke / delete confirmation */}
      <ConfirmKeyDialog
        target={confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onDone={() => {
          setConfirmTarget(null);
          void load();
        }}
      />
    </section>
  );
}

function CreateKeyForm({
  tenantId,
  onCreated,
  onCancel,
}: {
  tenantId: string;
  onCreated: (created: CreatedApiKey) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation(NS);
  const [name, setName] = useState('');
  const [environment, setEnvironment] = useState<CreateApiKeyInput['environment']>('production');
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    const parsed = createApiKeySchema.safeParse({ name, environment });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'invalid');
      return;
    }
    setSubmitting(true);
    const { created, backendMissing, error } = await createApiKey(tenantId, parsed.data);
    setSubmitting(false);
    if (created) {
      onCreated(created);
      return;
    }
    toast.error(backendMissing ? t('common.backendMissing') : error ?? t('api.create.error'));
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-4">
        <Input
          label={t('api.create.name')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('api.create.namePlaceholder')}
          required
        />
        <Select
          label={t('api.create.environment')}
          value={environment}
          onChange={(e) => setEnvironment(e.target.value as CreateApiKeyInput['environment'])}
          options={[
            { value: 'production', label: t('api.create.environments.production') },
            { value: 'staging', label: t('api.create.environments.staging') },
            { value: 'development', label: t('api.create.environments.development') },
          ]}
        />
        {fieldError && (
          <p className="text-sm text-[#b00020]" role="alert">
            {fieldError}
          </p>
        )}
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem', justifyContent: 'flex-end' }}>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" isLoading={submitting}>
          {submitting ? t('api.create.creating') : t('api.create.submit')}
        </Button>
      </div>
    </form>
  );
}

function RevealKeyDialog({ created, onClose }: { created: CreatedApiKey | null; onClose: () => void }) {
  const { t } = useTranslation(NS);
  const [copied, setCopied] = useState(false);
  const [copyNote, setCopyNote] = useState('');

  useEffect(() => {
    if (created) setCopied(false);
  }, [created]);

  const handleCopy = async () => {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.fullSecret);
      setCopied(true);
      setCopyNote(t('api.reveal.copied'));
    } catch {
      // Clipboard may be unavailable; the secret remains selectable in the box.
      setCopyNote(t('common.errorTitle'));
    }
  };

  if (!created) return null;

  return (
    <Dialog isOpen={!!created} onClose={onClose} title={t('api.reveal.title')} size="md">
      <div
        role="alert"
        style={{ background: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: 10, padding: '0.75rem', fontSize: '0.82rem', color: '#92400e', marginBottom: '0.75rem' }}
      >
        {t('api.reveal.warning')}
      </div>
      <div className="ent-secret" aria-label={t('api.reveal.title')}>
        {created.fullSecret}
      </div>
      <div aria-live="assertive" className="ent-sr-only">
        {copyNote}
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <Button type="button" variant="outline" onClick={handleCopy}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? t('common.copied') : t('api.reveal.copyButton')}
        </Button>
        <Button type="button" onClick={onClose}>
          {t('api.reveal.done')}
        </Button>
      </div>
    </Dialog>
  );
}

function ConfirmKeyDialog({
  target,
  onClose,
  onDone,
}: {
  target: { key: ApiKey; mode: 'revoke' | 'delete' } | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const { t } = useTranslation(NS);
  const [busy, setBusy] = useState(false);

  if (!target) return null;
  const { key, mode } = target;
  const isRevoke = mode === 'revoke';

  const handleConfirm = async () => {
    setBusy(true);
    const result = isRevoke ? await revokeApiKey(key.id) : await deleteApiKey(key.id);
    setBusy(false);
    if (result.ok) {
      toast.success(isRevoke ? t('api.revokeSuccess') : t('api.deleteSuccess'));
      onDone();
      return;
    }
    toast.error(result.backendMissing ? t('common.backendMissing') : result.error ?? t('common.errorTitle'));
  };

  return (
    <Dialog
      isOpen={!!target}
      onClose={onClose}
      title={isRevoke ? t('api.revokeDialog.title') : t('api.deleteDialog.title')}
      description={
        isRevoke
          ? t('api.revokeDialog.description', { name: key.name })
          : t('api.deleteDialog.description', { name: key.name })
      }
      size="sm"
    >
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
        <Button type="button" variant="secondary" onClick={onClose} disabled={busy}>
          {t('common.cancel')}
        </Button>
        <Button type="button" variant="destructive" onClick={handleConfirm} isLoading={busy}>
          {isRevoke ? t('api.revokeDialog.confirm') : t('api.deleteDialog.confirm')}
        </Button>
      </div>
    </Dialog>
  );
}

/* ═══ Usage (honest pending state — no fabricated telemetry) ═══ */

function UsageSection() {
  const { t } = useTranslation(NS);
  return (
    <section className="ent-section" aria-labelledby="ent-usage-heading">
      <h2 id="ent-usage-heading" className="ent-section-title" style={{ fontSize: '0.95rem' }}>
        <span aria-hidden="true">📈 </span>
        {t('api.usageTitle')}
      </h2>
      <PendingBlock title={t('api.usagePendingTitle')} desc={t('api.usagePendingDesc')} />
    </section>
  );
}

/* ═══ Webhooks ═══ */

function WebhooksSection({ tenantId }: { tenantId: string }) {
  const { t } = useTranslation(NS);
  const [hooks, setHooks] = useState<Webhook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backendMissing, setBackendMissing] = useState(false);
  const createDialog = useDialog();
  const [deleteTarget, setDeleteTarget] = useState<Webhook | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await loadWebhooks(tenantId);
    setHooks(result.data);
    setBackendMissing(result.backendMissing);
    setError(result.error);
    setLoading(false);
  }, [tenantId]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleToggle = async (hook: Webhook) => {
    const result = await toggleWebhook(hook.id, hook.is_active === false);
    if (result.ok) {
      toast.success(t('api.webhookToggleSuccess'));
      void load();
    } else {
      toast.error(result.backendMissing ? t('common.backendMissing') : result.error ?? t('common.errorTitle'));
    }
  };

  return (
    <section className="ent-section" aria-labelledby="ent-webhooks-heading">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <h2 id="ent-webhooks-heading" className="ent-section-title" style={{ fontSize: '0.95rem', marginBottom: 0 }}>
          <span aria-hidden="true">🔗 </span>
          {t('api.webhooksTitle')}
        </h2>
        <button className="ent-btn ent-btn-outline" onClick={createDialog.open} type="button" style={{ fontSize: '0.78rem' }}>
          <Plus size={15} aria-hidden="true" /> {t('api.newWebhook')}
        </button>
      </div>

      {loading ? (
        <LoadingBlock />
      ) : error ? (
        <ErrorBlock message={backendMissing ? t('common.backendMissing') : t('api.webhooksLoadError')} onRetry={() => void load()} />
      ) : hooks.length === 0 ? (
        <div className="ent-state">
          <div className="ent-state-icon" aria-hidden="true">🔗</div>
          <div className="ent-state-desc">{t('api.noWebhooks')}</div>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {hooks.map((w) => {
            const isActive = w.is_active !== false;
            return (
              <li
                key={w.id}
                style={{ background: 'white', borderRadius: '12px', padding: '0.6rem 0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}
              >
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.72rem', color: '#334155', wordBreak: 'break-all' }}>{w.url}</div>
                  <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>{(w.events ?? []).join(', ')}</div>
                </div>
                <label className="ent-check-row" style={{ minHeight: 36, fontSize: '0.72rem' }}>
                  <input type="checkbox" checked={isActive} onChange={() => void handleToggle(w)} />
                  {isActive ? t('common.active') : t('common.inactive')}
                </label>
                <button
                  className="ent-btn ent-btn-outline"
                  type="button"
                  onClick={() => setDeleteTarget(w)}
                  aria-label={`${t('api.delete')} ${w.url}`}
                  style={{ fontSize: '0.7rem', padding: '0.35rem 0.6rem', minHeight: 36, color: '#991b1b', borderColor: '#fca5a5' }}
                >
                  <Trash2 size={13} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog
        isOpen={createDialog.isOpen}
        onClose={createDialog.close}
        title={t('api.createWebhook.title')}
        description={t('api.createWebhook.description')}
        size="md"
      >
        <CreateWebhookForm
          tenantId={tenantId}
          onCreated={() => {
            createDialog.close();
            void load();
          }}
          onCancel={createDialog.close}
        />
      </Dialog>

      <DeleteWebhookDialog
        target={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDone={() => {
          setDeleteTarget(null);
          void load();
        }}
      />
    </section>
  );
}

function CreateWebhookForm({
  tenantId,
  onCreated,
  onCancel,
}: {
  tenantId: string;
  onCreated: () => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation(NS);
  const [url, setUrl] = useState('');
  const [events, setEvents] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const toggleEvent = (ev: string) => {
    setEvents((prev) => (prev.includes(ev) ? prev.filter((e) => e !== ev) : [...prev, ev]));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    const parsed = createWebhookSchema.safeParse({ url, events });
    if (!parsed.success) {
      const code = parsed.error.issues[0]?.message ?? 'invalid';
      setFieldError(code === 'events' ? t('api.createWebhook.eventsHelp') : code);
      return;
    }
    setSubmitting(true);
    const { webhook, backendMissing, error } = await createWebhook(tenantId, parsed.data);
    setSubmitting(false);
    if (webhook) {
      toast.success(t('api.createWebhook.success'));
      onCreated();
      return;
    }
    toast.error(backendMissing ? t('common.backendMissing') : error ?? t('api.createWebhook.error'));
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-4">
        <Input
          label={t('api.createWebhook.url')}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={t('api.createWebhook.urlPlaceholder')}
          inputMode="url"
          required
        />
        <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
          <legend className="ent-label">{t('api.createWebhook.events')}</legend>
          {WEBHOOK_EVENTS.map((ev) => {
            const id = `ent-ev-${ev}`;
            return (
              <label key={ev} htmlFor={id} className="ent-check-row" style={{ fontSize: '0.82rem' }}>
                <input id={id} type="checkbox" checked={events.includes(ev)} onChange={() => toggleEvent(ev)} />
                {t(`api.events.${ev}`)}
              </label>
            );
          })}
          <p className="ent-help">{t('api.createWebhook.eventsHelp')}</p>
        </fieldset>
        {fieldError && (
          <p className="text-sm text-[#b00020]" role="alert">
            {fieldError}
          </p>
        )}
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem', justifyContent: 'flex-end' }}>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" isLoading={submitting}>
          {submitting ? t('api.createWebhook.creating') : t('api.createWebhook.submit')}
        </Button>
      </div>
    </form>
  );
}

function DeleteWebhookDialog({
  target,
  onClose,
  onDone,
}: {
  target: Webhook | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const { t } = useTranslation(NS);
  const [busy, setBusy] = useState(false);

  if (!target) return null;

  const handleConfirm = async () => {
    setBusy(true);
    const result = await deleteWebhook(target.id);
    setBusy(false);
    if (result.ok) {
      toast.success(t('api.webhookDeleteSuccess'));
      onDone();
      return;
    }
    toast.error(result.backendMissing ? t('common.backendMissing') : result.error ?? t('common.errorTitle'));
  };

  return (
    <Dialog
      isOpen={!!target}
      onClose={onClose}
      title={t('api.webhookDeleteDialog.title')}
      description={t('api.webhookDeleteDialog.description', { url: target.url })}
      size="sm"
    >
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
        <Button type="button" variant="secondary" onClick={onClose} disabled={busy}>
          {t('common.cancel')}
        </Button>
        <Button type="button" variant="destructive" onClick={handleConfirm} isLoading={busy}>
          {t('api.webhookDeleteDialog.confirm')}
        </Button>
      </div>
    </Dialog>
  );
}
