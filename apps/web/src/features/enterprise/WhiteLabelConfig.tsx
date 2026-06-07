import { useEffect, useState, type FormEvent, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import {
  saveWhiteLabel,
  whiteLabelSchema,
  type Tenant,
  type WhiteLabelInput,
} from './enterpriseApi';
import {
  useTenants,
  BackButton,
  ScreenHeading,
  LoadingBlock,
  ErrorBlock,
  EmptyTenants,
  TenantPicker,
} from './enterpriseShared';

const NS = 'enterprise';

interface Props {
  headingRef?: RefObject<HTMLHeadingElement>;
  onBack: () => void;
}

const MODULE_KEYS = [
  'education',
  'employment',
  'health',
  'sports',
  'culture',
  'documents',
  'digital-twin',
  'business',
] as const;

const DEFAULT_COLORS = {
  primary: '#1e40af',
  secondary: '#0d9488',
  accent: '#f59e0b',
  background: '#f8fafc',
};

interface FormState {
  platform_name: string;
  domain: string;
  logo_url: string;
  color_primary: string;
  color_secondary: string;
  color_accent: string;
  color_background: string;
  enabled_modules: string[];
}

function tenantToForm(tn: Tenant): FormState {
  return {
    platform_name: tn.branding?.platform_name ?? tn.name ?? '',
    domain: tn.domain ?? '',
    logo_url: tn.logo_url ?? '',
    color_primary: tn.color_scheme?.primary ?? DEFAULT_COLORS.primary,
    color_secondary: tn.color_scheme?.secondary ?? DEFAULT_COLORS.secondary,
    color_accent: tn.color_scheme?.accent ?? DEFAULT_COLORS.accent,
    color_background: tn.color_scheme?.background ?? DEFAULT_COLORS.background,
    enabled_modules: tn.enabled_modules ?? [],
  };
}

export function WhiteLabelConfig({ headingRef, onBack }: Props) {
  const { t } = useTranslation(NS);
  const { tenants, loading, error, backendMissing, selectedId, setSelectedId, selected, reload } = useTenants();

  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  // Hydrate the form from the selected tenant whenever it changes.
  useEffect(() => {
    if (selected) setForm(tenantToForm(selected));
  }, [selected]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const toggleModule = (key: string) => {
    setForm((prev) => {
      if (!prev) return prev;
      const has = prev.enabled_modules.includes(key);
      return {
        ...prev,
        enabled_modules: has
          ? prev.enabled_modules.filter((m) => m !== key)
          : [...prev.enabled_modules, key],
      };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected || !form) return;
    setFieldError(null);

    const input: WhiteLabelInput = { ...form };
    const parsed = whiteLabelSchema.safeParse(input);
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'invalid');
      return;
    }

    setSaving(true);
    const { tenant, backendMissing: missing, error: saveError } = await saveWhiteLabel(selected.id, parsed.data);
    setSaving(false);

    if (tenant) {
      toast.success(t('whitelabel.success'));
      void reload();
      return;
    }
    toast.error(missing ? t('common.backendMissing') : saveError ?? t('whitelabel.error'));
  };

  return (
    <div>
      <BackButton onBack={onBack} />
      <ScreenHeading headingRef={headingRef} emoji="🎨">
        {t('whitelabel.title')}
      </ScreenHeading>

      {loading ? (
        <LoadingBlock />
      ) : error ? (
        <ErrorBlock message={backendMissing ? t('common.backendMissing') : t('whitelabel.loadError')} onRetry={() => void reload()} />
      ) : tenants.length === 0 ? (
        <EmptyTenants onCreate={onBack} />
      ) : !form ? (
        <LoadingBlock />
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <TenantPicker tenants={tenants} selectedId={selectedId ?? ''} onChange={setSelectedId} />

          <section className="ent-section" aria-labelledby="ent-branding-heading">
            <h2 id="ent-branding-heading" className="ent-section-title" style={{ fontSize: '0.95rem' }}>
              <span aria-hidden="true">🏷️ </span>
              {t('whitelabel.brandingTitle')}
            </h2>
            <div className="space-y-4" style={{ maxWidth: 480 }}>
              <Input
                label={t('whitelabel.platformName')}
                value={form.platform_name}
                onChange={(e) => update('platform_name', e.target.value)}
                required
              />
              <Input
                label={t('whitelabel.domain')}
                value={form.domain}
                onChange={(e) => update('domain', e.target.value)}
                inputMode="url"
                placeholder="inclusive.example.uz"
              />
              <Input
                label={t('whitelabel.logoUrl')}
                value={form.logo_url}
                onChange={(e) => update('logo_url', e.target.value)}
                inputMode="url"
                placeholder="https://example.uz/logo.svg"
              />
            </div>
          </section>

          <section className="ent-section" aria-labelledby="ent-colors-heading">
            <h2 id="ent-colors-heading" className="ent-section-title" style={{ fontSize: '0.95rem' }}>
              <span aria-hidden="true">🎨 </span>
              {t('whitelabel.colorsTitle')}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.75rem' }}>
              {([
                ['color_primary', 'primary'],
                ['color_secondary', 'secondary'],
                ['color_accent', 'accent'],
                ['color_background', 'background'],
              ] as const).map(([field, labelKey]) => {
                const id = `ent-${field}`;
                return (
                  <div key={field}>
                    <label htmlFor={id} className="ent-label">
                      {t(`whitelabel.colors.${labelKey}`)}
                    </label>
                    <input
                      id={id}
                      type="color"
                      className="ent-color-input"
                      value={form[field]}
                      onChange={(e) => update(field, e.target.value)}
                    />
                    <div className="ent-help" aria-hidden="true">
                      {form[field]}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="ent-section" aria-labelledby="ent-modules-heading">
            <h2 id="ent-modules-heading" className="ent-section-title" style={{ fontSize: '0.95rem' }}>
              <span aria-hidden="true">📦 </span>
              {t('whitelabel.modulesTitle')}
            </h2>
            <p className="ent-help" style={{ marginBottom: '0.5rem' }}>
              {t('whitelabel.modulesHelp')}
            </p>
            <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
              <legend className="ent-sr-only">{t('whitelabel.modulesTitle')}</legend>
              {MODULE_KEYS.map((key) => {
                const id = `ent-mod-${key}`;
                return (
                  <label key={key} htmlFor={id} className="ent-check-row">
                    <input
                      id={id}
                      type="checkbox"
                      checked={form.enabled_modules.includes(key)}
                      onChange={() => toggleModule(key)}
                    />
                    {t(`modules.${key}`)}
                  </label>
                );
              })}
            </fieldset>
          </section>

          {fieldError && (
            <p className="text-sm text-[#b00020]" role="alert" style={{ marginBottom: '0.75rem' }}>
              {fieldError}
            </p>
          )}

          <Button type="submit" isLoading={saving} className="w-full">
            <span aria-hidden="true">💾 </span>
            {saving ? t('whitelabel.saving') : t('whitelabel.save')}
          </Button>
        </form>
      )}
    </div>
  );
}
