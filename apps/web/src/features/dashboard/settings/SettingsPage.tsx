import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Settings, Bell, Lock, Palette, Globe, Accessibility,
  Database, Save, CheckCircle, AlertTriangle, Sun, Moon, Monitor,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Card, CardContent } from '@/components/ui/Card';
import { supabase } from '@/lib/supabase';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/* ── Toggle component ── */
function Toggle({
  label,
  checked,
  onChange,
  description,
}: {
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
  description?: string;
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
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 ${
          checked ? 'bg-[#0050b3]' : 'bg-gray-200'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white transition-transform shadow-sm ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </label>
  );
}

/* ── Section wrapper ── */
function SettingsSection({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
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
  const { t } = useTranslation();
  const [saveState, setSaveState] = useState<SaveState>('idle');

  // Notification toggles
  const [emailNotif, setEmailNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(false);
  const [pushNotif, setPushNotif] = useState(true);
  const [telegramNotif, setTelegramNotif] = useState(false);
  const [notifNewCourse, setNotifNewCourse] = useState(true);
  const [notifJobMatch, setNotifJobMatch] = useState(true);
  const [notifAppointment, setNotifAppointment] = useState(true);
  const [notifCommunity, setNotifCommunity] = useState(false);

  // Privacy
  const [profileVisibility, setProfileVisibility] = useState('private');
  const [activityVisible, setActivityVisible] = useState(false);
  const [analyticsOptIn, setAnalyticsOptIn] = useState(true);
  const [aiMemoryOptIn, setAiMemoryOptIn] = useState(true);

  // Interface
  const [theme, setTheme] = useState('system');
  const [fontSize, setFontSize] = useState('100');
  const [defaultModule, setDefaultModule] = useState('overview');
  const [layoutDensity, setLayoutDensity] = useState('comfortable');

  const handleSave = useCallback(async () => {
    setSaveState('saving');
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          settings_notifications: {
            email: emailNotif,
            sms: smsNotif,
            push: pushNotif,
            telegram: telegramNotif,
            new_course: notifNewCourse,
            job_match: notifJobMatch,
            appointment: notifAppointment,
            community: notifCommunity,
          },
          settings_privacy: {
            profile_visibility: profileVisibility,
            activity_visible: activityVisible,
            analytics_opt_in: analyticsOptIn,
            ai_memory_opt_in: aiMemoryOptIn,
          },
          settings_interface: {
            theme,
            font_size: fontSize,
            default_module: defaultModule,
            layout_density: layoutDensity,
          },
        },
      });
      if (error) throw error;
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 3000);
    } catch (err) {
      console.error('Failed to save settings:', err);
      setSaveState('error');
      setTimeout(() => setSaveState('idle'), 5000);
    }
  }, [emailNotif, smsNotif, pushNotif, telegramNotif, notifNewCourse, notifJobMatch, notifAppointment, notifCommunity, profileVisibility, activityVisible, analyticsOptIn, aiMemoryOptIn, theme, fontSize, defaultModule, layoutDensity]);

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <Settings className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
            {t('nav.settings', { defaultValue: 'Sozlamalar' })}
          </h1>
          <p className="text-gray-500 mt-1">
            Platform sozlamalarini boshqaring
          </p>
        </div>
        <Button onClick={handleSave} isLoading={saveState === 'saving'} disabled={saveState === 'saving'}>
          {saveState === 'saved' ? (
            <><CheckCircle className="h-4 w-4" aria-hidden="true" /> Saqlandi</>
          ) : saveState === 'error' ? (
            <><AlertTriangle className="h-4 w-4" aria-hidden="true" /> Xatolik</>
          ) : (
            <><Save className="h-4 w-4" aria-hidden="true" /> Saqlash</>
          )}
        </Button>
      </div>

      {/* §1 — Notifications */}
      <SettingsSection icon={Bell} title="Bildirishnomalar">
        <Toggle label="Email bildirishnomalar" checked={emailNotif} onChange={setEmailNotif} description="Muhim yangiliklarni emailda oling" />
        <Toggle label="SMS bildirishnomalar" checked={smsNotif} onChange={setSmsNotif} description="Telefon raqamingizga SMS" />
        <Toggle label="Push bildirishnomalar" checked={pushNotif} onChange={setPushNotif} description="Brauzer push xabarnomalari" />
        <Toggle label="Telegram bildirishnomalar" checked={telegramNotif} onChange={setTelegramNotif} description="Telegram botimiz orqali" />
        <div className="pt-3 mt-3 border-t border-gray-100">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Turi bo'yicha</p>
          <Toggle label="Yangi kurslar" checked={notifNewCourse} onChange={setNotifNewCourse} />
          <Toggle label="Mos vakansiyalar" checked={notifJobMatch} onChange={setNotifJobMatch} />
          <Toggle label="Uchrashuvlar" checked={notifAppointment} onChange={setNotifAppointment} />
          <Toggle label="Jamiyat yangiliklari" checked={notifCommunity} onChange={setNotifCommunity} />
        </div>
      </SettingsSection>

      {/* §2 — Privacy */}
      <SettingsSection icon={Lock} title="Maxfiylik">
        <Select
          label="Profil ko'rinishi"
          value={profileVisibility}
          onChange={(e) => setProfileVisibility(e.target.value)}
          options={[
            { value: 'private', label: 'Shaxsiy (faqat siz)' },
            { value: 'volunteers', label: "Faqat ko'ngillilar ko'radi" },
            { value: 'public', label: 'Ommaviy' },
          ]}
        />
        <div className="pt-2">
          <Toggle label="Faoliyatimni ko'rsatish" checked={activityVisible} onChange={setActivityVisible} description="Jamiyat bo'limida faoliyatingiz ko'rinadi" />
          <Toggle label="Analitika" checked={analyticsOptIn} onChange={setAnalyticsOptIn} description="Platformani yaxshilash uchun ma'lumotlar to'planadi" />
          <Toggle label="AI xotirasi" checked={aiMemoryOptIn} onChange={setAiMemoryOptIn} description="AI oldingi suhbatlarni eslab qoladi" />
        </div>
      </SettingsSection>

      {/* §3 — Interface */}
      <SettingsSection icon={Palette} title="Interfeys">
        <div className="space-y-4 pt-2">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Mavzu</p>
            <div className="flex gap-2">
              {[
                { value: 'light', icon: Sun, label: 'Yorug\'' },
                { value: 'dark', icon: Moon, label: 'Qorong\'u' },
                { value: 'system', icon: Monitor, label: 'Tizim' },
              ].map(({ value, icon: Icon, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTheme(value)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors min-h-[44px] ${
                    theme === value
                      ? 'bg-[#0050b3] text-white border-[#0050b3]'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                  }`}
                  aria-pressed={theme === value}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <Select
            label="Shrift o'lchami"
            value={fontSize}
            onChange={(e) => setFontSize(e.target.value)}
            options={[
              { value: '100', label: '100% (standart)' },
              { value: '125', label: '125%' },
              { value: '150', label: '150%' },
              { value: '200', label: '200%' },
              { value: '250', label: '250%' },
              { value: '300', label: '300%' },
            ]}
          />

          <Select
            label="Kirganingizda ochilishi kerak bo'lgan sahifa"
            value={defaultModule}
            onChange={(e) => setDefaultModule(e.target.value)}
            options={[
              { value: 'overview', label: 'Umumiy ko\'rinish' },
              { value: 'education', label: "Ta'lim" },
              { value: 'employment', label: 'Ish joylari' },
              { value: 'health', label: "Sog'liq" },
              { value: 'social', label: 'Ijtimoiy yordam' },
            ]}
          />

          <Select
            label="Joylashuv zichligi"
            value={layoutDensity}
            onChange={(e) => setLayoutDensity(e.target.value)}
            options={[
              { value: 'compact', label: 'Ixcham' },
              { value: 'comfortable', label: 'Qulay' },
              { value: 'spacious', label: 'Keng' },
            ]}
          />
        </div>
      </SettingsSection>

      {/* §4 — Language */}
      <SettingsSection icon={Globe} title="Til va mintaqa">
        <div className="space-y-4 pt-2">
          <Select
            label="Interfeys tili"
            options={[
              { value: 'uz', label: "O'zbekcha (lotin)" },
              { value: 'uz-cyrl', label: 'Ўзбекча (кирилл)' },
              { value: 'ru', label: 'Русский' },
              { value: 'en', label: 'English' },
            ]}
          />
          <Select
            label="Sana formati"
            options={[
              { value: 'dd.mm.yyyy', label: 'KK.OO.YYYY (01.04.2026)' },
              { value: 'yyyy-mm-dd', label: 'YYYY-OO-KK (2026-04-01)' },
              { value: 'mm/dd/yyyy', label: 'OO/KK/YYYY (04/01/2026)' },
            ]}
          />
        </div>
      </SettingsSection>

      {/* §5 — Assistive Tech */}
      <SettingsSection icon={Accessibility} title="Yordamchi texnologiyalar">
        <div className="py-2">
          <p className="text-sm text-gray-500 mb-3">
            Batafsil sozlamalar uchun <strong>Maxsus imkoniyatlar</strong> moduliga o'ting
          </p>
          <Button variant="outline" size="sm" onClick={() => window.location.href = '/dashboard/accessibility'}>
            <Accessibility className="h-4 w-4" aria-hidden="true" />
            Maxsus imkoniyatlar sozlamalariga o'tish
          </Button>
        </div>
      </SettingsSection>

      {/* §6 — Data */}
      <SettingsSection icon={Database} title="Ma'lumotlarni boshqarish">
        <div className="space-y-3 pt-2">
          <Button variant="outline" size="sm">
            Ma'lumotlarimni eksport qilish (JSON)
          </Button>
          <Button variant="outline" size="sm">
            AI suhbat tarixini tozalash
          </Button>
          <Button variant="outline" size="sm">
            Kesh va oflayn ma'lumotlarni tozalash
          </Button>
        </div>
      </SettingsSection>
    </div>
  );
}
