import { useState, useCallback, useEffect, type ElementType, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Settings, Bell, Lock, Palette, Globe, Accessibility,
  Database, Save, CheckCircle, AlertTriangle, Sun, Moon, Monitor,
  Loader2, Download, Trash2, HardDrive,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Card, CardContent } from '@/components/ui/Card';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchSettingsPrefs, saveSettingsPrefs, isAiMemoryAvailable,
  type AllSettingsPrefs,
} from '../dashboardApi';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/* ── Defaults (used only until a saved row hydrates) ── */
const DEFAULT_PREFS: AllSettingsPrefs = {
  notifications: {
    email: true, sms: false, push: true, telegram: false,
    new_course: true, job_match: true, appointment: true, community: false,
  },
  privacy: {
    profile_visibility: 'private', activity_visible: false,
    analytics_opt_in: true, ai_memory_opt_in: true,
  },
  interface: {
    theme: 'system', font_size: '100', default_module: 'overview',
    layout_density: 'comfortable', language: 'uz', date_format: 'dd.mm.yyyy',
  },
};

const LANGUAGES = ['uz', 'uz-cyrl', 'ru', 'en'] as const;

/* ── Toggle component ── */
function Toggle({ label, checked, onChange, description }: {
  label: string; checked: boolean; onChange: (val: boolean) => void; description?: string;
}) {
  return (
    <label className="flex items-center justify-between gap-4 py-2 cursor-pointer min-h-[44px]">
      <div className="flex-1 min-w-0">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        {description && <p className="text-xs text-gray-400 mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] focus-visible:ring-offset-2 ${checked ? 'bg-[#0050b3]' : 'bg-gray-300'}`}
      >
        <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform shadow-sm ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </label>
  );
}

/* ── Section wrapper ── */
function SettingsSection({ icon: Icon, title, children }: {
  icon: ElementType; title: string; children: ReactNode;
}) {
  return (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Icon className="h-5 w-5 text-[#0050b3]" aria-hidden="true" />
          {title}
        </h2>
        <div className="divide-y divide-gray-100">{children}</div>
      </CardContent>
    </Card>
  );
}

export function SettingsPage() {
  const { t, i18n } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [prefs, setPrefs] = useState<AllSettingsPrefs>({
    ...DEFAULT_PREFS,
    interface: { ...DEFAULT_PREFS.interface, language: i18n.language },
  });
  const [aiMemoryAvailable, setAiMemoryAvailable] = useState<boolean | null>(null);
  const [clearingCache, setClearingCache] = useState(false);

  /* ── Hydrate prefs on mount ── */
  useEffect(() => {
    let active = true;
    if (!userId) { setLoading(false); return; }
    fetchSettingsPrefs(userId)
      .then((saved) => {
        if (!active) return;
        if (saved) {
          setPrefs((prev) => ({
            notifications: { ...prev.notifications, ...saved.notifications },
            privacy: { ...prev.privacy, ...saved.privacy },
            interface: { ...prev.interface, ...saved.interface },
          }));
        }
      })
      .catch(() => { /* defaults remain; non-fatal */ })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userId]);

  /* ── AI memory feature detection ── */
  useEffect(() => {
    let active = true;
    isAiMemoryAvailable().then((v) => { if (active) setAiMemoryAvailable(v); });
    return () => { active = false; };
  }, []);

  /* ── Field setters ── */
  const setNotif = useCallback(<K extends keyof AllSettingsPrefs['notifications']>(key: K, val: boolean) => {
    setPrefs((p) => ({ ...p, notifications: { ...p.notifications, [key]: val } }));
  }, []);
  const setPriv = useCallback(<K extends keyof AllSettingsPrefs['privacy']>(key: K, val: AllSettingsPrefs['privacy'][K]) => {
    setPrefs((p) => ({ ...p, privacy: { ...p.privacy, [key]: val } }));
  }, []);
  const setIface = useCallback(<K extends keyof AllSettingsPrefs['interface']>(key: K, val: AllSettingsPrefs['interface'][K]) => {
    setPrefs((p) => ({ ...p, interface: { ...p.interface, [key]: val } }));
  }, []);

  /* ── Language: apply live immediately + persist on save ── */
  const handleLanguageChange = useCallback((lang: string) => {
    setIface('language', lang);
    void i18n.changeLanguage(lang);
  }, [i18n, setIface]);

  /* ── Save ── */
  const handleSave = useCallback(async () => {
    if (!userId) return;
    setSaveState('saving');
    try {
      await saveSettingsPrefs(userId, prefs);
      setSaveState('saved');
      toast.success(t('settings.saved'));
      setTimeout(() => setSaveState('idle'), 3000);
    } catch {
      setSaveState('error');
      toast.error(t('settings.saveError'));
      setTimeout(() => setSaveState('idle'), 5000);
    }
  }, [userId, prefs, t]);

  /* ── Clear cache (real: clears Cache Storage + non-auth localStorage) ── */
  const handleClearCache = useCallback(async () => {
    setClearingCache(true);
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      // Remove the dashboard layout cache; preserve auth/session keys.
      try { localStorage.removeItem('imkon_dashboard_layout'); } catch { /* ignore */ }
      toast.success(t('settings.data.cacheCleared'));
    } catch {
      toast.error(t('settings.data.cacheError'));
    } finally {
      setClearingCache(false);
    }
  }, [t]);

  if (loading) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center gap-3" aria-live="polite">
          <Loader2 className="h-6 w-6 animate-spin text-[#0050b3]" aria-hidden="true" />
          <span className="text-gray-500">{t('states.loading')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <Settings className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
            {t('settings.title')}
          </h1>
          <p className="text-gray-500 mt-1">{t('settings.subtitle')}</p>
        </div>
        <Button onClick={handleSave} isLoading={saveState === 'saving'} disabled={saveState === 'saving'}>
          {saveState === 'saved' ? (
            <><CheckCircle className="h-4 w-4" aria-hidden="true" /> {t('settings.savedLabel')}</>
          ) : saveState === 'error' ? (
            <><AlertTriangle className="h-4 w-4" aria-hidden="true" /> {t('settings.errorLabel')}</>
          ) : (
            <><Save className="h-4 w-4" aria-hidden="true" /> {t('settings.save')}</>
          )}
        </Button>
      </div>

      {/* §1 — Notifications */}
      <SettingsSection icon={Bell} title={t('settings.notifications.title')}>
        <Toggle label={t('settings.notifications.email')} checked={prefs.notifications.email} onChange={(v) => setNotif('email', v)} description={t('settings.notifications.emailDesc')} />
        <Toggle label={t('settings.notifications.sms')} checked={prefs.notifications.sms} onChange={(v) => setNotif('sms', v)} description={t('settings.notifications.smsDesc')} />
        <Toggle label={t('settings.notifications.push')} checked={prefs.notifications.push} onChange={(v) => setNotif('push', v)} description={t('settings.notifications.pushDesc')} />
        <Toggle label={t('settings.notifications.telegram')} checked={prefs.notifications.telegram} onChange={(v) => setNotif('telegram', v)} description={t('settings.notifications.telegramDesc')} />
        <div className="pt-3 mt-3 border-t border-gray-100">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">{t('settings.notifications.byType')}</p>
          <Toggle label={t('settings.notifications.newCourses')} checked={prefs.notifications.new_course} onChange={(v) => setNotif('new_course', v)} />
          <Toggle label={t('settings.notifications.jobMatch')} checked={prefs.notifications.job_match} onChange={(v) => setNotif('job_match', v)} />
          <Toggle label={t('settings.notifications.appointments')} checked={prefs.notifications.appointment} onChange={(v) => setNotif('appointment', v)} />
          <Toggle label={t('settings.notifications.community')} checked={prefs.notifications.community} onChange={(v) => setNotif('community', v)} />
        </div>
      </SettingsSection>

      {/* §2 — Privacy */}
      <SettingsSection icon={Lock} title={t('settings.privacy.title')}>
        <Select
          label={t('settings.privacy.profileVisibility')}
          value={prefs.privacy.profile_visibility}
          onChange={(e) => setPriv('profile_visibility', e.target.value as AllSettingsPrefs['privacy']['profile_visibility'])}
          options={[
            { value: 'private', label: t('settings.privacy.visPrivate') },
            { value: 'volunteers', label: t('settings.privacy.visVolunteers') },
            { value: 'public', label: t('settings.privacy.visPublic') },
          ]}
        />
        <div className="pt-2">
          <Toggle label={t('settings.privacy.showActivity')} checked={prefs.privacy.activity_visible} onChange={(v) => setPriv('activity_visible', v)} description={t('settings.privacy.showActivityDesc')} />
          <Toggle label={t('settings.privacy.analytics')} checked={prefs.privacy.analytics_opt_in} onChange={(v) => setPriv('analytics_opt_in', v)} description={t('settings.privacy.analyticsDesc')} />
          <Toggle label={t('settings.privacy.aiMemory')} checked={prefs.privacy.ai_memory_opt_in} onChange={(v) => setPriv('ai_memory_opt_in', v)} description={t('settings.privacy.aiMemoryDesc')} />
        </div>
      </SettingsSection>

      {/* §3 — Interface */}
      <SettingsSection icon={Palette} title={t('settings.interface.title')}>
        <div className="space-y-4 pt-2">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2" id="theme-label">{t('settings.interface.theme')}</p>
            <div className="flex gap-2" role="radiogroup" aria-labelledby="theme-label">
              {([
                { value: 'light', icon: Sun, label: t('settings.interface.themeLight') },
                { value: 'dark', icon: Moon, label: t('settings.interface.themeDark') },
                { value: 'system', icon: Monitor, label: t('settings.interface.themeSystem') },
              ] as const).map(({ value, icon: Icon, label }) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={prefs.interface.theme === value}
                  onClick={() => setIface('theme', value)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] ${prefs.interface.theme === value ? 'bg-[#0050b3] text-white border-[#0050b3]' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <Select
            label={t('settings.interface.fontSize')}
            value={prefs.interface.font_size}
            onChange={(e) => setIface('font_size', e.target.value)}
            options={[
              { value: '100', label: t('settings.interface.fontDefault') },
              { value: '125', label: '125%' },
              { value: '150', label: '150%' },
              { value: '200', label: '200%' },
              { value: '250', label: '250%' },
              { value: '300', label: '300%' },
            ]}
          />

          <Select
            label={t('settings.interface.defaultPage')}
            value={prefs.interface.default_module}
            onChange={(e) => setIface('default_module', e.target.value)}
            options={[
              { value: 'overview', label: t('settings.interface.pageOverview') },
              { value: 'education', label: t('modules.education', { ns: 'common' }) },
              { value: 'employment', label: t('modules.employment', { ns: 'common' }) },
              { value: 'health', label: t('modules.health', { ns: 'common' }) },
              { value: 'social', label: t('modules.social', { ns: 'common' }) },
            ]}
          />

          <Select
            label={t('settings.interface.density')}
            value={prefs.interface.layout_density}
            onChange={(e) => setIface('layout_density', e.target.value as AllSettingsPrefs['interface']['layout_density'])}
            options={[
              { value: 'compact', label: t('settings.interface.densityCompact') },
              { value: 'comfortable', label: t('settings.interface.densityComfortable') },
              { value: 'spacious', label: t('settings.interface.densitySpacious') },
            ]}
          />
        </div>
      </SettingsSection>

      {/* §4 — Language & region */}
      <SettingsSection icon={Globe} title={t('settings.language.title')}>
        <div className="space-y-4 pt-2">
          <Select
            label={t('settings.language.interface')}
            value={prefs.interface.language ?? i18n.language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            options={LANGUAGES.map((l) => ({ value: l, label: t(`settings.language.${l}`) }))}
          />
          <Select
            label={t('settings.language.dateFormat')}
            value={prefs.interface.date_format ?? 'dd.mm.yyyy'}
            onChange={(e) => setIface('date_format', e.target.value)}
            options={[
              { value: 'dd.mm.yyyy', label: t('settings.language.dateDmy') },
              { value: 'yyyy-mm-dd', label: t('settings.language.dateYmd') },
              { value: 'mm/dd/yyyy', label: t('settings.language.dateMdy') },
            ]}
          />
        </div>
      </SettingsSection>

      {/* §5 — Assistive Tech */}
      <SettingsSection icon={Accessibility} title={t('settings.assistive.title')}>
        <div className="py-2">
          <p className="text-sm text-gray-500 mb-3">{t('settings.assistive.desc')}</p>
          <Button variant="outline" size="sm" onClick={() => navigate('/dashboard/accessibility')}>
            <Accessibility className="h-4 w-4" aria-hidden="true" />
            {t('settings.assistive.open')}
          </Button>
        </div>
      </SettingsSection>

      {/* §6 — Data */}
      <SettingsSection icon={Database} title={t('settings.data.title')}>
        <div className="space-y-3 pt-2">
          <Link to="/dashboard/data-portability" className="inline-flex items-center gap-2 text-sm font-medium text-[#0050b3] underline underline-offset-2 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded">
            <Download className="h-4 w-4" aria-hidden="true" /> {t('settings.data.export')}
          </Link>

          {/* Clear AI history — honest disabled state until a backend bridge exists */}
          <div>
            <Button
              variant="outline"
              size="sm"
              className="text-red-600 border-red-200 hover:bg-red-50"
              disabled={aiMemoryAvailable !== true}
              aria-disabled={aiMemoryAvailable !== true}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" /> {t('settings.data.clearAi')}
            </Button>
            {aiMemoryAvailable !== true && (
              <p className="text-xs text-gray-400 mt-1">{t('settings.data.clearAiUnavailable')}</p>
            )}
          </div>

          <div>
            <Button variant="outline" size="sm" onClick={handleClearCache} isLoading={clearingCache} disabled={clearingCache}>
              {!clearingCache && <HardDrive className="h-4 w-4" aria-hidden="true" />} {t('settings.data.clearCache')}
            </Button>
            <p className="text-xs text-gray-400 mt-1">{t('settings.data.clearCacheDesc')}</p>
          </div>
        </div>
      </SettingsSection>
    </div>
  );
}
