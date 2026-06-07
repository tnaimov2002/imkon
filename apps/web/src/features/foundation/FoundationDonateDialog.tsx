/**
 * Donation dialog — records a REAL pledge into public.donations.
 *
 * Honesty contract: there is no payment provider wired. We are explicit in the
 * UI that this records a pledge with payment pending; we never claim a payment
 * was taken. Submit is auth-gated, validated, has pending/disabled state, and
 * announces its outcome via toast.
 */
import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Heart, Loader2 } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  recordDonationPledge,
  getFoundationErrorMessage,
  formatUzs,
  type FoundationCampaign,
} from './foundationApi';

const DONATION_PRESETS = [50_000, 100_000, 500_000, 1_000_000] as const;

interface Props {
  campaign: FoundationCampaign | null;
  onClose: () => void;
  onDonated: () => void;
}

export function FoundationDonateDialog({ campaign, onClose, onDonated }: Props) {
  const { t } = useTranslation('foundation');
  const { session } = useAuth();
  const [amount, setAmount] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const reset = useCallback(() => {
    setAmount('');
    setAnonymous(false);
  }, []);

  const handleClose = useCallback(() => {
    if (submitting) return;
    reset();
    onClose();
  }, [submitting, reset, onClose]);

  const submit = useCallback(async () => {
    if (!campaign) return;
    if (!session?.user?.id) {
      toast.error(t('donate.sign_in_required'));
      return;
    }
    const value = Number(amount.replace(/\s/g, ''));
    if (!Number.isFinite(value) || value <= 0) {
      toast.error(t('donate.amount_invalid'));
      return;
    }

    setSubmitting(true);
    try {
      await recordDonationPledge({
        campaignId: campaign.id,
        amountUzs: Math.round(value),
        isAnonymous: anonymous,
      });
      // Honest success: the PLEDGE was recorded, payment is pending.
      toast.success(t('donate.pledge_recorded'));
      reset();
      onDonated();
    } catch (err) {
      const msg = getFoundationErrorMessage(err);
      console.error('recordDonationPledge failed:', msg);
      toast.error(
        msg === 'not_authenticated'
          ? t('donate.sign_in_required')
          : t('donate.error'),
      );
    } finally {
      setSubmitting(false);
    }
  }, [campaign, session?.user?.id, amount, anonymous, t, reset, onDonated]);

  return (
    <Dialog
      isOpen={campaign !== null}
      onClose={handleClose}
      title={campaign ? t('donate.title', { title: campaign.title }) : ''}
      description={t('donate.pending_note')}
      size="md"
    >
      {campaign && (
        <div>
          <div className="fnd-presets" role="group" aria-label={t('donate.preset_group')}>
            {DONATION_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                className={`fnd-preset ${Number(amount) === preset ? 'fnd-preset--selected' : ''}`}
                aria-pressed={Number(amount) === preset}
                onClick={() => setAmount(String(preset))}
              >
                {formatUzs(preset)} so'm
              </button>
            ))}
          </div>

          <div className="fnd-field">
            <label className="fnd-field__label" htmlFor="fnd-donate-amount">
              {t('donate.amount_label')}
            </label>
            <input
              id="fnd-donate-amount"
              className="fnd-field__input"
              type="number"
              min={1}
              inputMode="numeric"
              placeholder={t('donate.amount_placeholder')}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <label className="fnd-checkbox">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              aria-label={t('donate.anonymous_label')}
            />
            <span>
              <span className="fnd-checkbox__title">{t('donate.anonymous_label')}</span>
              <span className="fnd-checkbox__desc">{t('donate.anonymous_desc')}</span>
            </span>
          </label>

          <p className="fnd-donate-note">{t('donate.pending_note')}</p>

          <div className="fnd-dialog-actions">
            <button type="button" className="fnd-btn fnd-btn-outline" onClick={handleClose} disabled={submitting}>
              {t('donate.cancel')}
            </button>
            <button
              type="button"
              className="fnd-btn fnd-btn-primary"
              style={{ flex: 1 }}
              onClick={submit}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} aria-hidden="true" className="fnd-spin" />
                  {t('donate.submitting')}
                </>
              ) : (
                <>
                  <Heart size={16} aria-hidden="true" />
                  {t('donate.confirm')}
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
