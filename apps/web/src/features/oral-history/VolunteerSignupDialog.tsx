/**
 * VolunteerSignupDialog — real volunteer sign-up. Inserts a
 * social_support.volunteers row (status='pending_review', is_active=false) via
 * the API. Honest: the user is told their application is under review; no fake
 * approval. If the caller already has a volunteer profile, an honest status is
 * shown instead of a duplicate form.
 */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Loader2, CheckCircle2, Clock } from 'lucide-react';
import { Dialog, Button } from '@/components/ui';
import {
  registerOralHistoryVolunteer,
  fetchMyVolunteer,
  type VolunteerPayload,
} from './oralHistoryApi';
import { VOLUNTEER_ROLE_KEYS, volunteerRoleLabel } from './oralHistoryLabels';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

export function VolunteerSignupDialog({ isOpen, onClose }: Props) {
  const { t } = useTranslation('oral-history');
  const [checking, setChecking] = useState(true);
  const [existingStatus, setExistingStatus] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [region, setRegion] = useState('');
  const [motivation, setMotivation] = useState('');
  const [roles, setRoles] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setChecking(true);
    setDone(false);
    void fetchMyVolunteer().then((res) => {
      if (cancelled) return;
      setExistingStatus(res.data?.status ?? null);
      setChecking(false);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const canSubmit =
    fullName.trim().length >= 2 && motivation.trim().length >= 10 && roles.length >= 1 && !submitting;

  async function handleSubmit() {
    setSubmitting(true);
    const payload: VolunteerPayload = {
      full_name: fullName.trim(),
      motivation: motivation.trim(),
      region: region.trim() || undefined,
      skills: roles,
    };
    const res = await registerOralHistoryVolunteer(payload);
    setSubmitting(false);
    if (res.error || !res.data) {
      toast.error(
        res.error === 'user_not_resolved' ? t('common.signInRequired') : t('volunteer.error'),
      );
      return;
    }
    setDone(true);
    toast.success(t('volunteer.submitted'));
  }

  function handleClose() {
    if (submitting) return;
    setFullName('');
    setRegion('');
    setMotivation('');
    setRoles([]);
    onClose();
  }

  return (
    <Dialog
      isOpen={isOpen}
      onClose={handleClose}
      title={t('volunteer.dialogTitle')}
      description={t('volunteer.dialogDesc')}
      size="md"
    >
      {checking ? (
        <div className="flex items-center gap-2 text-sm py-6" style={{ color: 'var(--theme-text-muted)' }}>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {t('common.loading')}
        </div>
      ) : done ? (
        <div className="text-center py-4" role="status">
          <Clock className="h-10 w-10 mx-auto text-amber-600" aria-hidden="true" />
          <h3 className="text-lg font-semibold mt-2" style={{ color: 'var(--theme-text)' }}>
            {t('volunteer.reviewTitle')}
          </h3>
          <p className="text-sm mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
            {t('volunteer.reviewBody')}
          </p>
          <Button variant="outline" className="mt-4" onClick={handleClose}>
            {t('common.close')}
          </Button>
        </div>
      ) : existingStatus ? (
        <div className="text-center py-4" role="status">
          {existingStatus === 'active' ? (
            <CheckCircle2 className="h-10 w-10 mx-auto text-green-600" aria-hidden="true" />
          ) : (
            <Clock className="h-10 w-10 mx-auto text-amber-600" aria-hidden="true" />
          )}
          <h3 className="text-lg font-semibold mt-2" style={{ color: 'var(--theme-text)' }}>
            {existingStatus === 'active' ? t('volunteer.activeTitle') : t('volunteer.pendingTitle')}
          </h3>
          <p className="text-sm mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
            {existingStatus === 'active' ? t('volunteer.activeBody') : t('volunteer.pendingBody')}
          </p>
          <Button variant="outline" className="mt-4" onClick={handleClose}>
            {t('common.close')}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <label htmlFor="vol-name" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
              {t('volunteer.fullName')}
            </label>
            <input
              id="vol-name"
              className="w-full rounded-lg border px-3 py-2 text-base min-h-[44px]"
              style={{ borderColor: 'var(--theme-border)' }}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              maxLength={160}
              required
            />
          </div>
          <div>
            <label htmlFor="vol-region" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
              {t('volunteer.region')}
            </label>
            <input
              id="vol-region"
              className="w-full rounded-lg border px-3 py-2 text-base min-h-[44px]"
              style={{ borderColor: 'var(--theme-border)' }}
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              maxLength={120}
            />
          </div>
          <fieldset>
            <legend className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
              {t('volunteer.roles')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {VOLUNTEER_ROLE_KEYS.map((r) => {
                const on = roles.includes(r);
                return (
                  <label
                    key={r}
                    className="inline-flex items-center px-3 py-2 rounded-full border text-sm font-medium cursor-pointer min-h-[40px]"
                    style={
                      on
                        ? { background: '#1e40af', color: 'white', borderColor: '#1e40af' }
                        : { borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }
                    }
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={on}
                      onChange={() => setRoles((cur) => toggle(cur, r))}
                    />
                    {volunteerRoleLabel(t, r)}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div>
            <label htmlFor="vol-motivation" className="block text-sm font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
              {t('volunteer.motivation')}
            </label>
            <textarea
              id="vol-motivation"
              className="w-full rounded-lg border px-3 py-2 text-base"
              style={{ borderColor: 'var(--theme-border)' }}
              rows={3}
              value={motivation}
              onChange={(e) => setMotivation(e.target.value)}
              maxLength={1000}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={handleClose} disabled={submitting}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleSubmit} disabled={!canSubmit}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {t('volunteer.submitting')}
                </>
              ) : (
                t('volunteer.submit')
              )}
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
