/**
 * ImportSection — GDPR Article 20 (receiving previously-exported data). Accepts
 * an IMKON export JSON file, validates its shape with zod, previews the
 * importable profile fields, and on confirmation upserts them to user_profiles.
 * Anything that is not a valid IMKON export is rejected honestly. No silent
 * persistence: nothing is written until the user clicks "Apply".
 */
import { useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Upload, FileUp, CheckCircle2, X } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { toast } from 'sonner';
import {
  parseImportFile,
  applyImportedProfile,
  type ParsedImport,
  type ImportProfile,
} from '../lib/dataPortabilityApi';

interface ImportSectionProps {
  userId: string;
  headingId: string;
}

export function ImportSection({ userId, headingId }: ImportSectionProps) {
  const { t } = useTranslation('data-portability');
  const inputRef = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [parsed, setParsed] = useState<ParsedImport | null>(null);

  const handleFile = async (file: File) => {
    setReading(true);
    setParsed(null);
    const res = await parseImportFile(file);
    setReading(false);
    if (res.error) {
      toast.error(t(`import.errors.${res.error}`));
      return;
    }
    if (res.data) setParsed(res.data);
  };

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
    // Reset so re-selecting the same file re-triggers change.
    e.target.value = '';
  };

  const handleApply = async () => {
    if (!parsed) return;
    setApplying(true);
    const profile: ImportProfile = parsed.profile;
    const res = await applyImportedProfile(userId, profile);
    setApplying(false);
    if (res.ok) {
      toast.success(t('import.applied'));
      setParsed(null);
    } else {
      toast.error(res.error === 'noFields' ? t('import.errors.noFields') : t('import.applyError'));
    }
  };

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-teal-50">
            <Upload className="h-5 w-5 text-teal-600" aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('import.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('import.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('import.explain')}</p>

        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={onInputChange}
          aria-hidden="true"
          tabIndex={-1}
        />

        {!parsed && (
          <Button
            variant="outline"
            className="w-full"
            isLoading={reading}
            onClick={() => inputRef.current?.click()}
          >
            {reading ? (
              t('import.reading')
            ) : (
              <>
                <FileUp className="h-4 w-4" aria-hidden="true" /> {t('import.choose')}
              </>
            )}
          </Button>
        )}

        {parsed && (
          <div className="rounded-xl border p-4" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }} aria-live="polite">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-5 w-5 text-teal-600" aria-hidden="true" />
              <h3 className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{t('import.previewTitle')}</h3>
            </div>
            <p className="text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>{t('import.previewHint')}</p>
            <dl className="space-y-1.5">
              {parsed.fields.map((f) => (
                <div key={f.key} className="grid grid-cols-2 gap-2 text-sm">
                  <dt style={{ color: 'var(--theme-text-muted)' }}>{t(`import.field.${f.key}`)}</dt>
                  <dd className="font-medium truncate m-0" style={{ color: 'var(--theme-text)' }} title={f.value}>{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex gap-2 mt-4">
              <Button variant="outline" onClick={() => setParsed(null)} disabled={applying}>
                <X className="h-4 w-4" aria-hidden="true" /> {t('import.discard')}
              </Button>
              <Button className="flex-1" isLoading={applying} onClick={handleApply}>
                {applying ? t('import.applying') : t('import.apply')}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
