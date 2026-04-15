import { useTranslation } from 'react-i18next';
import { Accessibility, Eye, Ear, Hand, Brain, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { useState } from 'react';
import { cn } from '@/lib/utils';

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

export function AccessibilityPage() {
  const { t } = useTranslation();

  const [prefs, setPrefs] = useState({
    // Visual
    highContrast: 'off',
    fontSize: '1.0',
    reduceMotion: false,
    colorBlindMode: 'off',
    focusIndicator: 'standard',
    // Auditory
    audioDescriptions: false,
    ttsEnabled: false,
    ttsSpeed: '1.0',
    // Motor
    voiceNavigation: false,
    dwellClicking: false,
    largeClickTargets: false,
    // Cognitive
    simpleLanguage: false,
    readingGuide: false,
    hideDistractions: false,
    // Sign Language
    signLanguageOverlay: false,
  });

  const updatePref = <K extends keyof typeof prefs>(key: K, value: (typeof prefs)[K]) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  const categories = [
    {
      icon: Eye,
      title: "Ko'rish imkoniyatlari",
      description: 'Ekran kontrasti, shrift o\'lchami va ranglar',
      prefs: (
        <div className="space-y-2">
          <Select
            label="Yuqori kontrast rejimi"
            options={[
              { value: 'off', label: "O'chirilgan" },
              { value: 'black_on_white', label: 'Qora — oq fon' },
              { value: 'white_on_black', label: 'Oq — qora fon' },
              { value: 'yellow_on_black', label: 'Sariq — qora fon' },
            ]}
            value={prefs.highContrast}
            onChange={(e) => updatePref('highContrast', e.target.value)}
          />
          <Select
            label="Shrift kattaligi"
            options={[
              { value: '0.8', label: 'Kichik (80%)' },
              { value: '1.0', label: 'Standart (100%)' },
              { value: '1.25', label: "Katta (125%)" },
              { value: '1.5', label: "Juda katta (150%)" },
              { value: '2.0', label: "Maksimal (200%)" },
            ]}
            value={prefs.fontSize}
            onChange={(e) => updatePref('fontSize', e.target.value)}
          />
          <PreferenceToggle
            id="reduce-motion"
            label="Animatsiyalarni kamaytirish"
            description="Barcha harakatlanuvchi elementlarni to'xtatadi"
            checked={prefs.reduceMotion}
            onChange={(v) => updatePref('reduceMotion', v)}
          />
          <Select
            label="Ranglarni ko'rish rejimi"
            options={[
              { value: 'off', label: 'Standart' },
              { value: 'protanopia', label: 'Protanopiya (qizil rang)' },
              { value: 'deuteranopia', label: 'Deyteranopiya (yashil rang)' },
              { value: 'tritanopia', label: 'Tritanopiya (ko\'k rang)' },
            ]}
            value={prefs.colorBlindMode}
            onChange={(e) => updatePref('colorBlindMode', e.target.value)}
          />
        </div>
      ),
    },
    {
      icon: Ear,
      title: "Eshitish imkoniyatlari",
      description: "Audio tavsiflar va nutqni o'qish",
      prefs: (
        <div className="space-y-2">
          <PreferenceToggle
            id="audio-desc"
            label="Audio tavsiflar"
            description="Video va tasvirlar uchun audio izoh"
            checked={prefs.audioDescriptions}
            onChange={(v) => updatePref('audioDescriptions', v)}
          />
          <PreferenceToggle
            id="tts"
            label="Matnni o'qish (TTS)"
            description="Ekrandagi matnni ovozli o'qib beradi"
            checked={prefs.ttsEnabled}
            onChange={(v) => updatePref('ttsEnabled', v)}
          />
          {prefs.ttsEnabled && (
            <Select
              label="O'qish tezligi"
              options={[
                { value: '0.5', label: 'Sekin (0.5x)' },
                { value: '0.75', label: "O'rta-sekin (0.75x)" },
                { value: '1.0', label: 'Normal (1x)' },
                { value: '1.25', label: 'Tez (1.25x)' },
                { value: '1.5', label: 'Juda tez (1.5x)' },
              ]}
              value={prefs.ttsSpeed}
              onChange={(e) => updatePref('ttsSpeed', e.target.value)}
            />
          )}
        </div>
      ),
    },
    {
      icon: Hand,
      title: "Harakat imkoniyatlari",
      description: 'Ovozli boshqarish va katta tugmalar',
      prefs: (
        <div className="space-y-2">
          <PreferenceToggle
            id="voice-nav"
            label="Ovozli navigatsiya"
            description="Ovoz buyruqlari bilan boshqarish"
            checked={prefs.voiceNavigation}
            onChange={(v) => updatePref('voiceNavigation', v)}
          />
          <PreferenceToggle
            id="dwell-click"
            label="Ko'z bilan bosish"
            description="Kursorni ushlab turish orqali bosish"
            checked={prefs.dwellClicking}
            onChange={(v) => updatePref('dwellClicking', v)}
          />
          <PreferenceToggle
            id="large-targets"
            label="Katta bosish maydonlari"
            description="Barcha tugmalar va havolalarni kattalashtiradi"
            checked={prefs.largeClickTargets}
            onChange={(v) => updatePref('largeClickTargets', v)}
          />
        </div>
      ),
    },
    {
      icon: Brain,
      title: "Kognitiv imkoniyatlar",
      description: "Sodda til va o'qishni osonlashtirish",
      prefs: (
        <div className="space-y-2">
          <PreferenceToggle
            id="simple-lang"
            label="Sodda til rejimi"
            description="Barcha matnlarni sodda tilda ko'rsatadi"
            checked={prefs.simpleLanguage}
            onChange={(v) => updatePref('simpleLanguage', v)}
          />
          <PreferenceToggle
            id="reading-guide"
            label="O'qish yo'riqnomasi"
            description="Satrlarni ajratib ko'rsatuvchi chiziq"
            checked={prefs.readingGuide}
            onChange={(v) => updatePref('readingGuide', v)}
          />
          <PreferenceToggle
            id="hide-distractions"
            label="Chalg'ituvchi elementlarni yashirish"
            description="Reklama va ortiqcha elementlarni olib tashlaydi"
            checked={prefs.hideDistractions}
            onChange={(v) => updatePref('hideDistractions', v)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <Accessibility className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
          {t('modules.accessibility')}
        </h1>
        <p className="text-gray-500 mt-1">
          Platformani o'zingizga moslang — barcha sozlamalar saqlanadi
        </p>
      </div>

      {/* Preference sections */}
      {categories.map(({ icon: Icon, title, description, prefs: prefContent }) => (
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
          <CardContent>{prefContent}</CardContent>
        </Card>
      ))}

      {/* Save button */}
      <div className="sticky bottom-4 flex justify-end">
        <Button size="lg" className="shadow-lg">
          <Save className="h-5 w-5" aria-hidden="true" />
          {t('save')}
        </Button>
      </div>
    </div>
  );
}
