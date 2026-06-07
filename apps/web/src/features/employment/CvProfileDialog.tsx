import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Upload, FileText, ExternalLink } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  getCvProfile,
  saveCvProfile,
  uploadCvFile,
  getCvSignedUrl,
  type CvProfile,
} from './employmentApi';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** Called after a successful save so the parent can refresh stats. */
  onSaved?: () => void;
}

/**
 * Resume / CV editing flow. Persists to emp_cv_profiles (updatable view) and
 * optionally uploads a CV file to the private `cv-files` bucket (own-folder).
 * All states are honest: loading, error toasts, pending upload, success toast.
 */
export function CvProfileDialog({ isOpen, onClose, onSaved }: Props) {
  const { t } = useTranslation('employment');
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState<CvProfile | null>(null);

  const [fullName, setFullName] = useState('');
  const [headline, setHeadline] = useState('');
  const [summary, setSummary] = useState('');
  const [skills, setSkills] = useState('');
  const [cvPdfUrl, setCvPdfUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!isOpen || !user) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      const { data, error } = await getCvProfile();
      if (cancelled) return;
      if (error) {
        toast.error(t('cv.load_error', { defaultValue: 'Could not load your resume.' }));
      }
      if (data) {
        setProfile(data);
        setFullName(data.full_name ?? '');
        setHeadline(data.headline ?? '');
        setSummary(data.summary_md ?? '');
        setSkills((data.skills ?? []).join(', '));
        setCvPdfUrl(data.cv_pdf_url ?? undefined);
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [isOpen, user, t]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      toast.error(t('cv.file_too_large', { defaultValue: 'File is too large (max 10 MB)' }));
      e.target.value = '';
      return;
    }
    setUploading(true);
    const { data, error } = await uploadCvFile(file);
    setUploading(false);
    e.target.value = '';
    if (error || !data) {
      toast.error(t('cv.upload_error', { defaultValue: 'Could not upload file. Please try again.' }));
      return;
    }
    // Store the storage path; signed URLs are generated on demand.
    setCvPdfUrl(data.path);
    toast.success(t('cv.save_success', { defaultValue: 'Resume saved' }));
  };

  const handleViewFile = async () => {
    if (!cvPdfUrl) return;
    const { data, error } = await getCvSignedUrl(cvPdfUrl);
    if (error || !data) {
      toast.error(t('cv.upload_error', { defaultValue: 'Could not open file.' }));
      return;
    }
    window.open(data, '_blank', 'noopener,noreferrer');
  };

  const handleSave = async () => {
    setSaving(true);
    const skillsArr = skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const { error } = await saveCvProfile({
      id: profile?.id,
      full_name: fullName.trim() || undefined,
      headline: headline.trim() || undefined,
      summary_md: summary.trim() || undefined,
      skills: skillsArr,
      cv_pdf_url: cvPdfUrl,
    });
    setSaving(false);
    if (error) {
      toast.error(t('cv.save_error', { defaultValue: 'Could not save resume. Please try again.' }));
      return;
    }
    toast.success(t('cv.save_success', { defaultValue: 'Resume saved' }));
    onSaved?.();
    onClose();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('cv.dialog_title', { defaultValue: 'Update resume' })}
      size="lg"
    >
      {loading ? (
        <div className="flex items-center justify-center py-10" role="status" aria-live="polite">
          <div className="emp-loading__spinner" />
          <span className="sr-only">{t('detail.loading', { defaultValue: 'Loading' })}</span>
        </div>
      ) : (
        <div className="space-y-4">
          <Input
            label={t('cv.full_name', { defaultValue: 'Full name' })}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
          />
          <Input
            label={t('cv.headline', { defaultValue: 'Professional headline' })}
            placeholder={t('cv.headline_placeholder', { defaultValue: '' })}
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
          />
          <Textarea
            label={t('cv.summary', { defaultValue: 'Summary' })}
            placeholder={t('cv.summary_placeholder', { defaultValue: '' })}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={4}
          />
          <Input
            label={t('cv.skills', { defaultValue: 'Skills (comma separated)' })}
            placeholder={t('cv.skills_placeholder', { defaultValue: '' })}
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
          />

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-gray-700">
              {t('cv.file_label', { defaultValue: 'Resume file (PDF)' })}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf"
                onChange={handleFileChange}
                className="sr-only"
                id="cv-file-input"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                isLoading={uploading}
                disabled={uploading}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                {uploading
                  ? t('cv.uploading', { defaultValue: 'Uploading...' })
                  : t('cv.file_label', { defaultValue: 'Resume file (PDF)' })}
              </Button>
              {cvPdfUrl && (
                <button
                  type="button"
                  onClick={handleViewFile}
                  className="inline-flex items-center gap-1 text-sm text-[#0050b3] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded min-h-[44px] px-1"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  {t('cv.view_file', { defaultValue: 'View file' })}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {t('cv.file_hint', { defaultValue: 'Optional. PDF, DOC or DOCX up to 10 MB.' })}
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} isLoading={saving} disabled={saving} className="flex-1">
              {t('cv.save', { defaultValue: 'Save resume' })}
            </Button>
            <Button variant="outline" onClick={onClose} className="flex-1" disabled={saving}>
              {t('cv.cancel', { defaultValue: 'Cancel' })}
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
