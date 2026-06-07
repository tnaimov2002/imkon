import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Accessibility, Eye, Ear, Hand, Brain, Save,
  CheckCircle, AlertTriangle, RotateCcw, Mic,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { cn } from '@/lib/utils';
import {
  useAccessibility,
  type AccessibilityPreferences,
} from '@/hooks/useAccessibility';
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
  const descId = `${id}-desc`;
  const labelId = `${id}-label`;
  return (
    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 min-h-[44px] transition-colors">
      <label htmlFor={id} className="relative inline-flex items-center shrink-0 mt-0.5 cursor-pointer">
        <span className="sr-only" id={labelId}>{label}</span>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
          role="switch"
          aria-checked={checked}
          aria-describedby={descId}
        />
        <span
          aria-hidden="true"
          className={cn(
            'w-11 h-6 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#ff6b00] peer-focus-visible:ring-offset-2',
            checked ? 'bg-[#0050b3]' : 'bg-gray-300',
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            'absolute left-[2px] top-[2px] w-5 h-5 bg-white rounded-full transition-transform shadow-sm',
            checked && 'translate-x-5',
          )}
        />
      </label>
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-medium text-gray-900">{label}</span>
        <span id={descId} className="block text-xs text-gray-500 mt-0.5">{description}</span>
      </label>
    </div>
  );
}

/* ── Live Preview Banner ── */
function LivePreviewBanner() {
  const { t } = useTranslation('accessibility');
  return (
    <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-4 flex items-center gap-3">
      <div className="p-2 rounded-lg bg-purple-100">
        <Eye className="h-5 w-5 text-purple-600" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-medium text-purple-900">
          {t('livePreview.title')}
        </p>
        <p className="text-xs text-purple-600">
          {t('livePreview.body')}
        </p>
      </div>
    </div>
  );
}

interface CategorySection {
  key: string;
  icon: typeof Eye;
  title: string;
  description: string;
  content: ReactNode;
}

export function AccessibilityPage() {
  const { t } = useTranslation('accessibility');
  const {
    prefs,
    updatePref,
    resetToDefaults,
    restorePrefs,
    saveToDatabase,
    saveStatus,
  } = useAccessibility();

  const voiceFirst = useVoiceFirst();
  const resetDialog = useDialog();

  // Screen-reader announcement decoupled from the Save button's internal label.
  // Polite for success/info; assertive for errors (WCAG 4.1.3 Status Messages).
  const [politeMessage, setPoliteMessage] = useState('');
  const [assertiveMessage, setAssertiveMessage] = useState('');

  // Announce the save outcome to AT when the async save status settles. Decoupled
  // from the button label swap, which is not reliably announced once focused.
  const prevSaveStatus = useRef(saveStatus);
  useEffect(() => {
    if (prevSaveStatus.current !== saveStatus) {
      if (saveStatus === 'saving') {
        setAssertiveMessage('');
        setPoliteMessage(t('status.saving'));
      } else if (saveStatus === 'saved') {
        setPoliteMessage(t('status.saved'));
      } else if (saveStatus === 'error') {
        setAssertiveMessage(t('status.error'));
      }
      prevSaveStatus.current = saveStatus;
    }
  }, [saveStatus, t]);

  const handleSave = (): void => {
    void saveToDatabase();
  };

  const handleResetConfirmed = (): void => {
    const snapshot = resetToDefaults();
    resetDialog.close();
    setAssertiveMessage('');
    setPoliteMessage(t('status.reset'));
    toast.success(t('toast.resetDone.title'), {
      description: t('toast.resetDone.description'),
      action: {
        label: t('actions.undo'),
        onClick: () => {
          restorePrefs(snapshot);
          setPoliteMessage(t('toast.restored'));
        },
      },
    });
  };

  const categories: CategorySection[] = [
    {
      key: 'visual',
      icon: Eye,
      title: t('categories.visual.title'),
      description: t('categories.visual.description'),
      content: (
        <div className="space-y-2">
          <Select
            label={t('fields.highContrast.label')}
            options={[
              { value: 'off', label: t('fields.highContrast.options.off') },
              { value: 'black_on_white', label: t('fields.highContrast.options.black_on_white') },
              { value: 'white_on_black', label: t('fields.highContrast.options.white_on_black') },
              { value: 'yellow_on_black', label: t('fields.highContrast.options.yellow_on_black') },
            ]}
            value={prefs.high_contrast_mode}
            onChange={(e) => updatePref('high_contrast_mode', e.target.value as AccessibilityPreferences['high_contrast_mode'])}
          />
          <Select
            label={t('fields.fontSize.label')}
            options={[
              { value: '0.8', label: t('fields.fontSize.options.small') },
              { value: '1', label: t('fields.fontSize.options.standard') },
              { value: '1.25', label: t('fields.fontSize.options.large') },
              { value: '1.5', label: t('fields.fontSize.options.extraLarge') },
              { value: '2', label: t('fields.fontSize.options.max') },
            ]}
            value={String(prefs.font_size_multiplier)}
            onChange={(e) => updatePref('font_size_multiplier', parseFloat(e.target.value))}
          />
          <PreferenceToggle
            id="reduce-motion"
            label={t('fields.reduceMotion.label')}
            description={t('fields.reduceMotion.description')}
            checked={prefs.reduce_motion}
            onChange={(v) => updatePref('reduce_motion', v)}
          />
          <Select
            label={t('fields.colorBlind.label')}
            options={[
              { value: 'off', label: t('fields.colorBlind.options.off') },
              { value: 'protanopia', label: t('fields.colorBlind.options.protanopia') },
              { value: 'deuteranopia', label: t('fields.colorBlind.options.deuteranopia') },
              { value: 'tritanopia', label: t('fields.colorBlind.options.tritanopia') },
            ]}
            value={prefs.color_blind_mode}
            onChange={(e) => updatePref('color_blind_mode', e.target.value as AccessibilityPreferences['color_blind_mode'])}
          />
          <Select
            label={t('fields.cursorSize.label')}
            options={[
              { value: 'normal', label: t('fields.cursorSize.options.normal') },
              { value: 'large', label: t('fields.cursorSize.options.large') },
              { value: 'extra_large', label: t('fields.cursorSize.options.extra_large') },
            ]}
            value={prefs.cursor_size}
            onChange={(e) => updatePref('cursor_size', e.target.value as AccessibilityPreferences['cursor_size'])}
          />
          <Select
            label={t('fields.focusIndicator.label')}
            options={[
              { value: 'standard', label: t('fields.focusIndicator.options.standard') },
              { value: 'bold', label: t('fields.focusIndicator.options.bold') },
              { value: 'glow', label: t('fields.focusIndicator.options.glow') },
            ]}
            value={prefs.focus_indicator_style}
            onChange={(e) => updatePref('focus_indicator_style', e.target.value)}
          />
        </div>
      ),
    },
    {
      key: 'auditory',
      icon: Ear,
      title: t('categories.auditory.title'),
      description: t('categories.auditory.description'),
      content: (
        <div className="space-y-2">
          <PreferenceToggle
            id="audio-desc"
            label={t('fields.audioDescriptions.label')}
            description={t('fields.audioDescriptions.description')}
            checked={prefs.enable_audio_descriptions}
            onChange={(v) => updatePref('enable_audio_descriptions', v)}
          />
          <PreferenceToggle
            id="tts"
            label={t('fields.tts.label')}
            description={t('fields.tts.description')}
            checked={prefs.tts_enabled}
            onChange={(v) => updatePref('tts_enabled', v)}
          />
          {prefs.tts_enabled && (
            <Select
              label={t('fields.ttsSpeed.label')}
              options={[
                { value: '0.5', label: t('fields.ttsSpeed.options.slow') },
                { value: '0.75', label: t('fields.ttsSpeed.options.mediumSlow') },
                { value: '1', label: t('fields.ttsSpeed.options.normal') },
                { value: '1.25', label: t('fields.ttsSpeed.options.fast') },
                { value: '1.5', label: t('fields.ttsSpeed.options.veryFast') },
              ]}
              value={String(prefs.tts_speed)}
              onChange={(e) => updatePref('tts_speed', parseFloat(e.target.value))}
            />
          )}
        </div>
      ),
    },
    {
      key: 'motor',
      icon: Hand,
      title: t('categories.motor.title'),
      description: t('categories.motor.description'),
      content: (
        <div className="space-y-2">
          <PreferenceToggle
            id="voice-nav"
            label={t('fields.voiceNav.label')}
            description={t('fields.voiceNav.description')}
            checked={prefs.enable_voice_navigation}
            onChange={(v) => updatePref('enable_voice_navigation', v)}
          />
          <PreferenceToggle
            id="dwell-click"
            label={t('fields.dwellClick.label')}
            description={t('fields.dwellClick.description')}
            checked={prefs.enable_dwell_clicking}
            onChange={(v) => updatePref('enable_dwell_clicking', v)}
          />
          <PreferenceToggle
            id="large-targets"
            label={t('fields.largeTargets.label')}
            description={t('fields.largeTargets.description')}
            checked={prefs.large_click_targets}
            onChange={(v) => updatePref('large_click_targets', v)}
          />
          <Select
            label={t('fields.inputMethod.label')}
            options={[
              { value: 'keyboard', label: t('fields.inputMethod.options.keyboard') },
              { value: 'voice', label: t('fields.inputMethod.options.voice') },
              { value: 'sign_language', label: t('fields.inputMethod.options.sign_language') },
              { value: 'switch', label: t('fields.inputMethod.options.switch') },
              { value: 'eye_tracking', label: t('fields.inputMethod.options.eye_tracking') },
            ]}
            value={prefs.preferred_input_method}
            onChange={(e) => updatePref('preferred_input_method', e.target.value as AccessibilityPreferences['preferred_input_method'])}
          />
        </div>
      ),
    },
    {
      key: 'cognitive',
      icon: Brain,
      title: t('categories.cognitive.title'),
      description: t('categories.cognitive.description'),
      content: (
        <div className="space-y-2">
          <PreferenceToggle
            id="simple-lang"
            label={t('fields.simpleLanguage.label')}
            description={t('fields.simpleLanguage.description')}
            checked={prefs.simple_language_mode}
            onChange={(v) => updatePref('simple_language_mode', v)}
          />
          <PreferenceToggle
            id="reading-guide"
            label={t('fields.readingGuide.label')}
            description={t('fields.readingGuide.description')}
            checked={prefs.reading_guide}
            onChange={(v) => updatePref('reading_guide', v)}
          />
          <PreferenceToggle
            id="hide-distractions"
            label={t('fields.hideDistractions.label')}
            description={t('fields.hideDistractions.description')}
            checked={prefs.hide_distracting_elements}
            onChange={(v) => updatePref('hide_distracting_elements', v)}
          />
          <Select
            label={t('fields.readingLevel.label')}
            options={[
              { value: 'simple', label: t('fields.readingLevel.options.simple') },
              { value: 'standard', label: t('fields.readingLevel.options.standard') },
              { value: 'advanced', label: t('fields.readingLevel.options.advanced') },
            ]}
            value={prefs.reading_level}
            onChange={(e) => updatePref('reading_level', e.target.value as AccessibilityPreferences['reading_level'])}
          />
        </div>
      ),
    },
    {
      key: 'voiceFirst',
      icon: Mic,
      title: t('categories.voiceFirst.title'),
      description: t('categories.voiceFirst.description'),
      content: (
        <div className="space-y-2">
          <PreferenceToggle
            id="voice-first-mode"
            label={t('voiceFirst.enable.label')}
            description={t('voiceFirst.enable.description')}
            checked={voiceFirst.state.isEnabled}
            onChange={() => voiceFirst.toggleVoiceMode()}
          />
          {voiceFirst.state.isEnabled && (
            <>
              <PreferenceToggle
                id="voice-nav-vf"
                label={t('fields.voiceNav.label')}
                description={t('fields.voiceNav.description')}
                checked={prefs.enable_voice_navigation}
                onChange={(v) => updatePref('enable_voice_navigation', v)}
              />
              <Select
                label={t('fields.ttsVoice.label')}
                options={[
                  { value: 'uz-female-1', label: t('fields.ttsVoice.options.uz-female-1') },
                  { value: 'uz-male-1', label: t('fields.ttsVoice.options.uz-male-1') },
                  { value: 'uz-female-2', label: t('fields.ttsVoice.options.uz-female-2') },
                  { value: 'uz-male-2', label: t('fields.ttsVoice.options.uz-male-2') },
                  { value: 'neutral', label: t('fields.ttsVoice.options.neutral') },
                ]}
                value={prefs.tts_voice}
                onChange={(e) => updatePref('tts_voice', e.target.value)}
              />
              <Select
                label={t('fields.ttsSpeed.label')}
                options={[
                  { value: '0.5', label: t('fields.ttsSpeed.options.slow') },
                  { value: '0.75', label: t('fields.ttsSpeed.options.mediumSlow') },
                  { value: '1', label: t('fields.ttsSpeed.options.normal') },
                  { value: '1.25', label: t('fields.ttsSpeed.options.fast') },
                  { value: '1.5', label: t('fields.ttsSpeed.options.veryFast') },
                ]}
                value={String(prefs.tts_speed)}
                onChange={(e) => updatePref('tts_speed', parseFloat(e.target.value))}
              />
              <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-700">{t('voiceFirst.tip')}</p>
              </div>
            </>
          )}
          {!voiceFirst.state.isEnabled && (
            <Button
              onClick={() => voiceFirst.showActivation()}
              className="mt-2 w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700 hover:bg-purple-600"
            >
              <Mic className="h-5 w-5" aria-hidden="true" />
              {t('voiceFirst.activate')}
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Status announcements for assistive technology (WCAG 4.1.3) */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {politeMessage}
      </div>
      <div className="sr-only" role="alert" aria-live="assertive" aria-atomic="true">
        {assertiveMessage}
      </div>

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <Accessibility className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
            {t('title')}
          </h1>
          <p className="text-gray-500 mt-1">{t('subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={resetDialog.open}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t('actions.reset')}
          </Button>
          <Button
            onClick={handleSave}
            isLoading={saveStatus === 'saving'}
            disabled={saveStatus === 'saving'}
          >
            {saveStatus === 'saved' ? (
              <><CheckCircle className="h-4 w-4" aria-hidden="true" /> {t('actions.saved')}</>
            ) : saveStatus === 'error' ? (
              <><AlertTriangle className="h-4 w-4" aria-hidden="true" /> {t('actions.error')}</>
            ) : (
              <><Save className="h-5 w-5" aria-hidden="true" /> {t('actions.save')}</>
            )}
          </Button>
        </div>
      </div>

      {/* Live preview notice */}
      <LivePreviewBanner />

      {/* Preference sections */}
      {categories.map(({ key, icon: Icon, title, description, content }) => (
        <Card key={key}>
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

      {/* Destructive reset confirmation */}
      <Dialog
        isOpen={resetDialog.isOpen}
        onClose={resetDialog.close}
        title={t('resetDialog.title')}
        description={t('resetDialog.description')}
        size="sm"
      >
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <Button variant="outline" onClick={resetDialog.close}>
            {t('resetDialog.cancel')}
          </Button>
          <Button variant="destructive" onClick={handleResetConfirmed}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t('resetDialog.confirm')}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
