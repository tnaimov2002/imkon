/**
 * RecordStoryDialog — the real record flow:
 *   1. Capture audio with MediaRecorder (honest "not supported" / permission
 *      states). Local preview before submitting.
 *   2. Fill metadata + explicit public-consent checkbox.
 *   3. Upload the captured bytes to cv-files and insert a recording row with
 *      status='submitted' and consent_public from the checkbox.
 *
 * Nothing is faked: if recording is unsupported or upload/insert fails, the
 * user sees a real error and no row is created.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Mic, Square, Pause, Play, Trash2, Loader2, MicOff } from 'lucide-react';
import { Dialog, Button } from '@/components/ui';
import { useMediaRecorder, formatDuration } from './useMediaRecorder';
import {
  uploadAudio,
  createRecording,
  extForMime,
  RECORDING_LANGUAGES,
  type CreateRecordingPayload,
} from './oralHistoryApi';
import { languageLabel } from './oralHistoryLabels';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  onCreated: () => void;
}

export function RecordStoryDialog({ isOpen, onClose, userId, onCreated }: Props) {
  const { t } = useTranslation('oral-history');
  const rec = useMediaRecorder();

  const [storyteller, setStoryteller] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState<string>('uz');
  const [region, setRegion] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit =
    !!rec.blob && storyteller.trim().length >= 2 && title.trim().length >= 2 && !submitting;

  function handleClose() {
    if (submitting) return;
    rec.reset();
    setStoryteller('');
    setTitle('');
    setDescription('');
    setLanguage('uz');
    setRegion('');
    setConsent(false);
    onClose();
  }

  async function handleSubmit() {
    if (!rec.blob) return;
    setSubmitting(true);
    const ext = extForMime(rec.mimeType);
    const fileName = `story.${ext}`;
    const up = await uploadAudio(userId, rec.blob, fileName, rec.mimeType);
    if (up.error || !up.data) {
      setSubmitting(false);
      toast.error(
        up.error === 'file_too_large' ? t('record.tooLarge') : t('record.uploadError'),
      );
      return;
    }
    const payload: CreateRecordingPayload = {
      user_id: userId,
      storyteller_name: storyteller.trim(),
      title: title.trim(),
      description: description.trim() || undefined,
      language: language as CreateRecordingPayload['language'],
      region: region.trim() || undefined,
      audio_path: up.data,
      duration_seconds: rec.seconds || undefined,
      consent_public: consent,
    };
    const res = await createRecording(payload);
    setSubmitting(false);
    if (res.error || !res.data) {
      toast.error(t('record.saveError'));
      return;
    }
    toast.success(t('record.submitted'));
    onCreated();
    handleClose();
  }

  return (
    <Dialog
      isOpen={isOpen}
      onClose={handleClose}
      title={t('record.dialogTitle')}
      description={t('record.dialogDesc')}
      size="lg"
    >
      {/* Unsupported state — honest, no fake recorder. */}
      {!rec.isSupported ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 flex items-start gap-3">
          <MicOff className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">{t('record.unsupportedTitle')}</p>
            <p className="mt-1">{t('record.unsupportedBody')}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Recorder controls */}
          <div className="rounded-xl border p-4" style={{ borderColor: 'var(--theme-border)' }}>
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-sm font-medium flex items-center gap-2"
                style={{ color: 'var(--theme-text)' }}
              >
                <Mic className="h-4 w-4 text-red-600" aria-hidden="true" /> {t('record.recorder')}
              </span>
              <span
                className="text-lg font-mono tabular-nums"
                aria-live="polite"
                aria-label={t('record.elapsed', { time: formatDuration(rec.seconds) })}
              >
                {formatDuration(rec.seconds)}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {rec.status === 'idle' && (
                <Button onClick={() => void rec.start()} className="bg-red-600 hover:bg-red-700">
                  <Mic className="h-4 w-4" aria-hidden="true" /> {t('record.start')}
                </Button>
              )}
              {rec.status === 'recording' && (
                <>
                  <Button variant="outline" onClick={rec.pause}>
                    <Pause className="h-4 w-4" aria-hidden="true" /> {t('record.pause')}
                  </Button>
                  <Button onClick={rec.stop} className="bg-red-600 hover:bg-red-700">
                    <Square className="h-4 w-4" aria-hidden="true" /> {t('record.stop')}
                  </Button>
                </>
              )}
              {rec.status === 'paused' && (
                <>
                  <Button onClick={rec.resume}>
                    <Play className="h-4 w-4" aria-hidden="true" /> {t('record.resume')}
                  </Button>
                  <Button onClick={rec.stop} className="bg-red-600 hover:bg-red-700">
                    <Square className="h-4 w-4" aria-hidden="true" /> {t('record.stop')}
                  </Button>
                </>
              )}
              {rec.status === 'stopped' && rec.blob && (
                <Button variant="outline" onClick={rec.reset}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> {t('record.discard')}
                </Button>
              )}
            </div>

            {/* Honest mic errors */}
            {rec.error && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {rec.error === 'permission_denied'
                  ? t('record.permissionDenied')
                  : t('record.micError')}
              </p>
            )}

            {/* Local preview of the captured recording */}
            {rec.previewUrl && (
              <div className="mt-3">
                <p className="text-xs mb-1" style={{ color: 'var(--theme-text-muted)' }}>
                  {t('record.preview')}
                </p>
                <audio controls src={rec.previewUrl} className="w-full" aria-label={t('record.previewAria')} />
              </div>
            )}
          </div>

          {/* Metadata */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="oh-storyteller" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
                {t('record.storyteller')}
              </label>
              <input
                id="oh-storyteller"
                className="w-full rounded-lg border px-3 py-2 text-base min-h-[44px]"
                style={{ borderColor: 'var(--theme-border)' }}
                value={storyteller}
                onChange={(e) => setStoryteller(e.target.value)}
                maxLength={160}
                required
              />
            </div>
            <div>
              <label htmlFor="oh-title" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
                {t('record.titleField')}
              </label>
              <input
                id="oh-title"
                className="w-full rounded-lg border px-3 py-2 text-base min-h-[44px]"
                style={{ borderColor: 'var(--theme-border)' }}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={200}
                required
              />
            </div>
            <div>
              <label htmlFor="oh-language" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
                {t('record.language')}
              </label>
              <select
                id="oh-language"
                className="w-full rounded-lg border px-3 py-2 text-base min-h-[44px] bg-white"
                style={{ borderColor: 'var(--theme-border)' }}
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {RECORDING_LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {languageLabel(t, l)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="oh-region" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
                {t('record.region')}
              </label>
              <input
                id="oh-region"
                className="w-full rounded-lg border px-3 py-2 text-base min-h-[44px]"
                style={{ borderColor: 'var(--theme-border)' }}
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                maxLength={120}
              />
            </div>
          </div>

          <div>
            <label htmlFor="oh-desc" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
              {t('record.description')}
            </label>
            <textarea
              id="oh-desc"
              className="w-full rounded-lg border px-3 py-2 text-base"
              style={{ borderColor: 'var(--theme-border)' }}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
            />
          </div>

          {/* Explicit consent — drives consent_public; never defaulted true */}
          <label className="flex items-start gap-2 text-sm rounded-lg border p-3" style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}>
            <input
              type="checkbox"
              className="mt-0.5 h-5 w-5"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>{t('record.consent')}</span>
          </label>
          <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            {t('record.consentHint')}
          </p>

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={handleClose} disabled={submitting}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleSubmit} disabled={!canSubmit}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {t('record.submitting')}
                </>
              ) : (
                t('record.submit')
              )}
            </Button>
          </div>
          {!rec.blob && (
            <p className="text-xs text-right" style={{ color: 'var(--theme-text-muted)' }}>
              {t('record.needRecording')}
            </p>
          )}
        </div>
      )}
    </Dialog>
  );
}
