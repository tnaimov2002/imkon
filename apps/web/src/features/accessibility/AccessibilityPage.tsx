import { useTranslation } from 'react-i18next';
import {
  Accessibility, Eye, Ear, Hand, Brain, Save,
  CheckCircle, AlertTriangle, RotateCcw, Mic,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import { useAccessibility, type AccessibilityPreferences } from '@/hooks/useAccessibility';
import { useVoiceFirst } from '@/features/voice-first/VoiceFirstProvider';

/* ── Toggle Component ── */
interface PreferenceToggleProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  id: string;
}

function PreferenceToggle({ label, description, checked, onChange, id }: PreferenceToggleProps) {
  return (
    <label
      htmlFor={id}
      className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 cursor-pointer min-h-[44px] transition-colors"
    >
      <div className="relative inline-flex items-center shrink-0 mt-0.5">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
          role="switch"
          aria-checked={checked}
        />
        <div
          className={cn(
            'w-11 h-6 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#ff6b00] peer-focus-visible:ring-offset-2',
            checked ? 'bg-[#0050b3]' : 'bg-gray-300',
          )}
        />
        <div
          className={cn(
            'absolute left-[2px] top-[2px] w-5 h-5 bg-white rounded-full transition-transform shadow-sm',
            checked && 'translate-x-5',
          )}
        />
      </div>
      <div>
        <div className="text-sm font-medium text-gray-900">{label}</div>
        <div className="text-xs text-gray-500 mt-0.5">{description}</div>
      </div>
    </label>
  );
}

/* ── Live Preview Banner ── */
function LivePreviewBanner() {
  return (
    <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-4 flex items-center gap-3">
      <div className="p-2 rounded-lg bg-purple-100">
        <Eye className="h-5 w-5 text-purple-600" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-medium text-purple-900">
          Jonli ko'rinish rejimi
        </p>
        <p className="text-xs text-purple-600">
          Barcha o'zgarishlar darhol ekranda ko'rinadi. "Saqlash" tugmasini bosib DB ga yozing.
        </p>
      </div>
    </div>
  );
}

export function AccessibilityPage() {
  const { t } = useTranslation();
  const {
    prefs,
    updatePref,
    resetToDefaults,
    saveToDatabase,
    saveStatus,
  } = useAccessibility();

  const voiceFirst = useVoiceFirst();

  const categories = [
    {
      icon: Eye,
      title: "Ko'rish imkoniyatlari",
      description: "Ekran kontrasti, shrift o'lchami va ranglar",
      content: (
        <div className="space-y-2">
          <Select
            label="Yuqori kontrast rejimi"
            options={[
              { value: 'off', label: "O'chirilgan" },
              { value: 'black_on_white', label: 'Qora — oq fon' },
              { value: 'white_on_black', label: 'Oq — qora fon' },
              { value: 'yellow_on_black', label: 'Sariq — qora fon' },
            ]}
            value={prefs.high_contrast_mode}
            onChange={(e) => updatePref('high_contrast_mode', e.target.value as AccessibilityPreferences['high_contrast_mode'])}
          />
          <Select
            label="Shrift kattaligi"
            options={[
              { value: '0.8', label: 'Kichik (80%)' },
              { value: '1', label: 'Standart (100%)' },
              { value: '1.25', label: "Katta (125%)" },
              { value: '1.5', label: "Juda katta (150%)" },
              { value: '2', label: "Maksimal (200%)" },
            ]}
            value={String(prefs.font_size_multiplier)}
            onChange={(e) => updatePref('font_size_multiplier', parseFloat(e.target.value))}
          />
          <PreferenceToggle
            id="reduce-motion"
            label="Animatsiyalarni kamaytirish"
            description="Barcha harakatlanuvchi elementlarni to'xtatadi"
            checked={prefs.reduce_motion}
            onChange={(v) => updatePref('reduce_motion', v)}
          />
          <Select
            label="Ranglarni ko'rish rejimi"
            options={[
              { value: 'off', label: 'Standart' },
              { value: 'protanopia', label: 'Protanopiya (qizil rang)' },
              { value: 'deuteranopia', label: 'Deyteranopiya (yashil rang)' },
              { value: 'tritanopia', label: "Tritanopiya (ko'k rang)" },
            ]}
            value={prefs.color_blind_mode}
            onChange={(e) => updatePref('color_blind_mode', e.target.value as AccessibilityPreferences['color_blind_mode'])}
          />
          <Select
            label="Kursor o'lchami"
            options={[
              { value: 'normal', label: 'Standart' },
              { value: 'large', label: 'Katta' },
              { value: 'extra_large', label: "Juda katta" },
            ]}
            value={prefs.cursor_size}
            onChange={(e) => updatePref('cursor_size', e.target.value as AccessibilityPreferences['cursor_size'])}
          />
          <Select
            label="Fokus ko'rsatkich uslubi"
            options={[
              { value: 'standard', label: 'Standart' },
              { value: 'bold', label: "Qalin ko'rsatkich" },
              { value: 'glow', label: "Yonadigan ko'rsatkich" },
            ]}
            value={prefs.focus_indicator_style}
            onChange={(e) => updatePref('focus_indicator_style', e.target.value)}
          />
        </div>
      ),
    },
    {
      icon: Ear,
      title: "Eshitish imkoniyatlari",
      description: "Audio tavsiflar va nutqni o'qish",
      content: (
        <div className="space-y-2">
          <PreferenceToggle
            id="audio-desc"
            label="Audio tavsiflar"
            description="Video va tasvirlar uchun audio izoh"
            checked={prefs.enable_audio_descriptions}
            onChange={(v) => updatePref('enable_audio_descriptions', v)}
          />
          <PreferenceToggle
            id="tts"
            label="Matnni o'qish (TTS)"
            description="Ekrandagi matnni ovozli o'qib beradi"
            checked={prefs.tts_enabled}
            onChange={(v) => updatePref('tts_enabled', v)}
          />
          {prefs.tts_enabled && (
            <Select
              label="O'qish tezligi"
              options={[
                { value: '0.5', label: 'Sekin (0.5x)' },
                { value: '0.75', label: "O'rta-sekin (0.75x)" },
                { value: '1', label: 'Normal (1x)' },
                { value: '1.25', label: 'Tez (1.25x)' },
                { value: '1.5', label: 'Juda tez (1.5x)' },
              ]}
              value={String(prefs.tts_speed)}
              onChange={(e) => updatePref('tts_speed', parseFloat(e.target.value))}
            />
          )}
        </div>
      ),
    },
    {
      icon: Hand,
      title: "Harakat imkoniyatlari",
      description: 'Ovozli boshqarish va katta tugmalar',
      content: (
        <div className="space-y-2">
          <PreferenceToggle
            id="voice-nav"
            label="Ovozli navigatsiya"
            description="Ovoz buyruqlari bilan boshqarish"
            checked={prefs.enable_voice_navigation}
            onChange={(v) => updatePref('enable_voice_navigation', v)}
          />
          <PreferenceToggle
            id="dwell-click"
            label="Ko'z bilan bosish"
            description="Kursorni ushlab turish orqali bosish"
            checked={prefs.enable_dwell_clicking}
            onChange={(v) => updatePref('enable_dwell_clicking', v)}
          />
          <PreferenceToggle
            id="large-targets"
            label="Katta bosish maydonlari"
            description="Barcha tugmalar va havolalarni kattalashtiradi"
            checked={prefs.large_click_targets}
            onChange={(v) => updatePref('large_click_targets', v)}
          />
          <Select
            label="Asosiy boshqarish usuli"
            options={[
              { value: 'keyboard', label: 'Klaviatura' },
              { value: 'voice', label: 'Ovoz' },
              { value: 'switch', label: 'Switch qurilma' },
              { value: 'eye_tracking', label: "Ko'z bilan boshqarish" },
            ]}
            value={prefs.preferred_input_method}
            onChange={(e) => updatePref('preferred_input_method', e.target.value as AccessibilityPreferences['preferred_input_method'])}
          />
        </div>
      ),
    },
    {
      icon: Brain,
      title: "Kognitiv imkoniyatlar",
      description: "Sodda til va o'qishni osonlashtirish",
      content: (
        <div className="space-y-2">
          <PreferenceToggle
            id="simple-lang"
            label="Sodda til rejimi"
            description="Barcha matnlarni sodda tilda ko'rsatadi"
            checked={prefs.simple_language_mode}
            onChange={(v) => updatePref('simple_language_mode', v)}
          />
          <PreferenceToggle
            id="reading-guide"
            label="O'qish yo'riqnomasi"
            description="Satrlarni ajratib ko'rsatuvchi chiziq"
            checked={prefs.reading_guide}
            onChange={(v) => updatePref('reading_guide', v)}
          />
          <PreferenceToggle
            id="hide-distractions"
            label="Chalg'ituvchi elementlarni yashirish"
            description="Ortiqcha animatsiyalarni olib tashlaydi"
            checked={prefs.hide_distracting_elements}
            onChange={(v) => updatePref('hide_distracting_elements', v)}
          />
          <Select
            label="O'qish darajasi"
            options={[
              { value: 'simple', label: 'Sodda' },
              { value: 'standard', label: 'Standart' },
              { value: 'advanced', label: "Ilg'or" },
            ]}
            value={prefs.reading_level}
            onChange={(e) => updatePref('reading_level', e.target.value as AccessibilityPreferences['reading_level'])}
          />
        </div>
      ),
    },
    {
      icon: Mic,
      title: "Ovoz rejimi (Voice-First)",
      description: "Platformani to'liq ovoz bilan boshqaring",
      content: (
        <div className="space-y-2">
          <PreferenceToggle
            id="voice-first-mode"
            label="Ovoz rejimini yoqish"
            description="Alt+V tugmasini bosib ham yoqishingiz mumkin"
            checked={voiceFirst.state.isEnabled}
            onChange={() => voiceFirst.toggleVoiceMode()}
          />
          {voiceFirst.state.isEnabled && (
            <>
              <PreferenceToggle
                id="voice-nav"
                label="Ovozli navigatsiya"
                description="Ovoz buyruqlari bilan boshqarish"
                checked={prefs.enable_voice_navigation}
                onChange={(v) => updatePref('enable_voice_navigation', v)}
              />
              <Select
                label="Ovoz shaxsiyati"
                options={[
                  { value: 'malika', label: 'Malika — iliq ayol ovozi' },
                  { value: 'botir', label: 'Botir — do\'stona erkak ovozi' },
                  { value: 'gulnora', label: 'Gulnora — professional ayol' },
                  { value: 'shavkat', label: 'Shavkat — ishonchli erkak' },
                  { value: 'neutral', label: 'Neytral — standart robot' },
                ]}
                value={prefs.tts_voice}
                onChange={(e) => updatePref('tts_voice', e.target.value)}
              />
              <Select
                label="O'qish tezligi"
                options={[
                  { value: '0.5', label: 'Sekin (0.5x)' },
                  { value: '0.75', label: "O'rta-sekin (0.75x)" },
                  { value: '1', label: 'Normal (1x)' },
                  { value: '1.25', label: 'Tez (1.25x)' },
                  { value: '1.5', label: 'Juda tez (1.5x)' },
                ]}
                value={String(prefs.tts_speed)}
                onChange={(e) => updatePref('tts_speed', parseFloat(e.target.value))}
              />
              <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-700">
                  💡 <strong>Maslahat:</strong> "Yordam" deb ayting buyruqlar ro'yxati uchun.
                  Alt+V — tezkor yoqish/o'chirish.
                </p>
              </div>
            </>
          )}
          {!voiceFirst.state.isEnabled && (
            <button
              onClick={() => voiceFirst.showActivation()}
              className="mt-2 w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl font-medium text-sm hover:shadow-lg transition-all flex items-center justify-center gap-2 min-h-[44px]"
            >
              <Mic className="h-5 w-5" aria-hidden="true" />
              Ovoz rejimini sozlash va yoqish
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <Accessibility className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
            {t('modules.accessibility')}
          </h1>
          <p className="text-gray-500 mt-1">
            Platformani o'zingizga moslang — barcha sozlamalar saqlanadi
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={resetToDefaults}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Qaytarish
          </Button>
          <Button
            onClick={saveToDatabase}
            isLoading={saveStatus === 'saving'}
            disabled={saveStatus === 'saving'}
          >
            {saveStatus === 'saved' ? (
              <><CheckCircle className="h-4 w-4" aria-hidden="true" /> Saqlandi</>
            ) : saveStatus === 'error' ? (
              <><AlertTriangle className="h-4 w-4" aria-hidden="true" /> Xatolik</>
            ) : (
              <><Save className="h-5 w-5" aria-hidden="true" /> {t('save')}</>
            )}
          </Button>
        </div>
      </div>

      {/* Live preview notice */}
      <LivePreviewBanner />

      {/* Preference sections */}
      {categories.map(({ icon: Icon, title, description, content }) => (
        <Card key={title}>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-50">
                <Icon className="h-5 w-5 text-purple-600" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
                <p className="text-sm text-gray-500">{description}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>{content}</CardContent>
        </Card>
      ))}
    </div>
  );
}
