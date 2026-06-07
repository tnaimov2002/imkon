import { useState, type FormEvent, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  createTenant,
  computeDashboardStats,
  createTenantSchema,
  type CreateTenantInput,
} from './enterpriseApi';
import {
  useTenants,
  BackButton,
  ScreenHeading,
  LoadingBlock,
  ErrorBlock,
  EmptyTenants,
} from './enterpriseShared';

const NS = 'enterprise';

interface Props {
  headingRef?: RefObject<HTMLHeadingElement>;
  onBack: () => void;
}

export function EnterpriseDashboard({ headingRef, onBack }: Props) {
  const { t } = useTranslation(NS);
  const { tenants, loading, error, backendMissing, reload } = useTenants();
  const createDialog = useDialog();

  const stats = computeDashboardStats(tenants);

  const onCreated = () => {
    createDialog.close();
    void reload();
  };

  return (
    <div>
      <BackButton onBack={onBack} />
      <ScreenHeading headingRef={headingRef} emoji="📊">
        {t('dashboard.title')}
      </ScreenHeading>

      {loading ? (
        <LoadingBlock />
      ) : error ? (
        <ErrorBlock message={backendMissing ? t('common.backendMissing') : t('dashboard.loadError')} onRetry={() => void reload()} />
      ) : tenants.length === 0 ? (
        <EmptyTenants onCreate={createDialog.open} />
      ) : (
        <>
          {/* KPI tiles — all derived from REAL tenant rows. */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
              gap: '0.75rem',
              marginBottom: '1.5rem',
            }}
          >
            {[
              { num: stats.totalUsers.toLocaleString(), label: t('dashboard.stats.users'), color: '#334155' },
              { num: String(stats.activeModules), label: t('dashboard.stats.modules'), color: '#6366f1' },
              { num: String(stats.activeTenants), label: t('dashboard.stats.activeTenants'), color: '#10b981' },
              { num: String(stats.tenantCount), label: t('dashboard.stats.tenants'), color: '#f59e0b' },
            ].map((s) => (
              <div
                key={s.label}
                style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}
              >
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: s.color }}>{s.num}</div>
                <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>{s.label}</div>
              </div>
            ))}
          </div>

          <section className="ent-section" aria-labelledby="ent-tenants-heading">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h2 id="ent-tenants-heading" className="ent-section-title" style={{ fontSize: '0.95rem', marginBottom: 0 }}>
                <span aria-hidden="true">🏢 </span>
                {t('dashboard.tenantsTitle')}
              </h2>
              <button className="ent-btn ent-btn-outline" onClick={createDialog.open} type="button" style={{ fontSize: '0.78rem' }}>
                <Plus size={15} aria-hidden="true" /> {t('dashboard.newTenant')}
              </button>
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {tenants.map((tn) => {
                const isActive = tn.is_active !== false;
                return (
                  <li
                    key={tn.id}
                    style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}
                  >
                    <div
                      style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--ent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.9rem', flexShrink: 0 }}
                      aria-hidden="true"
                    >
                      🏢
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{tn.name}</div>
                      <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>
                        {(tn.current_users ?? 0).toLocaleString()} {t('dashboard.usersLabel')} ·{' '}
                        {(tn.enabled_modules?.length ?? 0)} {t('dashboard.modulesLabel')}
                      </div>
                    </div>
                    <span
                      style={{ fontSize: '0.68rem', fontWeight: 600, padding: '0.15rem 0.45rem', borderRadius: 6, background: isActive ? '#d1fae5' : '#fef3c7', color: isActive ? '#065f46' : '#92400e' }}
                    >
                      {isActive ? t('dashboard.statusActive') : t('dashboard.statusInactive')}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}

      <Dialog
        isOpen={createDialog.isOpen}
        onClose={createDialog.close}
        title={t('createTenant.title')}
        description={t('createTenant.description')}
        size="md"
      >
        <CreateTenantForm onCreated={onCreated} onCancel={createDialog.close} />
      </Dialog>
    </div>
  );
}

/* ── Create-tenant form ── */

interface CreateTenantFormProps {
  onCreated: () => void;
  onCancel: () => void;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function CreateTenantForm({ onCreated, onCancel }: CreateTenantFormProps) {
  const { t } = useTranslation(NS);
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [domain, setDomain] = useState('');
  const [plan, setPlan] = useState<CreateTenantInput['subscription_plan']>('standard');
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugEdited) setSlug(slugify(value));
  };

  const fieldErrorLabel = (code: string): string => {
    // zod issue messages are short codes; map to friendly text where useful.
    if (code === 'slug') return t('createTenant.slugHelp');
    if (code === 'domain') return t('createTenant.domainPlaceholder');
    return code;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    setFieldError(null);

    const input: CreateTenantInput = { name, slug, domain, subscription_plan: plan };
    const parsed = createTenantSchema.safeParse(input);
    if (!parsed.success) {
      setFieldError(fieldErrorLabel(parsed.error.issues[0]?.message ?? 'invalid'));
      return;
    }

    setSubmitting(true);
    const { tenant, backendMissing, error } = await createTenant(user.id, parsed.data);
    setSubmitting(false);

    if (tenant) {
      toast.success(t('createTenant.success'));
      onCreated();
      return;
    }
    toast.error(backendMissing ? t('common.backendMissing') : error ?? t('createTenant.error'));
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-4">
        <Input
          label={t('createTenant.name')}
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder={t('createTenant.namePlaceholder')}
          required
        />
        <Input
          label={t('createTenant.slug')}
          value={slug}
          onChange={(e) => {
            setSlugEdited(true);
            setSlug(e.target.value);
          }}
          placeholder={t('createTenant.slugPlaceholder')}
          helperText={t('createTenant.slugHelp')}
          required
        />
        <Input
          label={t('createTenant.domain')}
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          placeholder={t('createTenant.domainPlaceholder')}
          type="text"
          inputMode="url"
        />
        <Select
          label={t('createTenant.plan')}
          value={plan}
          onChange={(e) => setPlan(e.target.value as CreateTenantInput['subscription_plan'])}
          options={[
            { value: 'standard', label: t('createTenant.plans.standard') },
            { value: 'government', label: t('createTenant.plans.government') },
            { value: 'university', label: t('createTenant.plans.university') },
            { value: 'enterprise', label: t('createTenant.plans.enterprise') },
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
          {submitting ? t('createTenant.creating') : t('createTenant.submit')}
        </Button>
      </div>
    </form>
  );
}
