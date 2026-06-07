/**
 * InquiryDialog — shared contact/order modal for housing.
 *
 * Used both to contact a property owner and to order an adaptation service.
 * Submits a real row into hou_inquiries via useInquiry (zod-validated, RLS
 * enforced). It never claims a reply was sent — it shows an honest note that
 * the owner/provider will respond, and on success surfaces a pending state.
 */

import { useEffect, useState } from 'react';
import { Info, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Dialog, Textarea, Button } from '@/components/ui';
import { useInquiry } from './useHousingData';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** Human-readable name of the target listing or service (for the heading). */
  targetTitle: string;
  /**
   * Provide exactly one of these. Explicit `| undefined` is required because the
   * project enables `exactOptionalPropertyTypes`, and callers pass
   * `target?.id` (which is `string | undefined`).
   */
  propertyId?: string | undefined;
  serviceId?: string | undefined;
  /** Optional contact phone to surface as an alternative honest channel. */
  contactPhone?: string | null | undefined;
  /** Optional prefilled message (e.g. "I would like to order: <service>"). */
  defaultMessage?: string | undefined;
}

const MAX_LEN = 1000;

export function InquiryDialog({
  isOpen,
  onClose,
  targetTitle,
  propertyId,
  serviceId,
  contactPhone,
  defaultMessage = '',
}: Props) {
  const { t } = useTranslation('housing');
  const { submit, submitting, isSignedIn } = useInquiry();
  const [message, setMessage] = useState(defaultMessage);

  // Reset the field whenever the dialog (re)opens for a different target.
  useEffect(() => {
    if (isOpen) setMessage(defaultMessage);
  }, [isOpen, defaultMessage]);

  const handleSubmit = async () => {
    const payload = serviceId
      ? { service_id: serviceId, message }
      : propertyId
        ? { property_id: propertyId, message }
        : null;
    if (!payload) return;
    const ok = await submit(payload);
    if (ok) onClose();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('inquiry.title', 'Soʻrov yuborish')}
      description={targetTitle}
      size="md"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Honest expectation-setting note */}
        <div className="hs-note" role="note">
          <Info size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            {serviceId
              ? t(
                  'inquiry.note_service',
                  'Soʻrovingiz xizmat koʻrsatuvchiga yuboriladi. Ular siz bilan bogʻlanadi.',
                )
              : t(
                  'inquiry.note_property',
                  'Soʻrovingiz eʼlon egasiga yuboriladi. Ular siz bilan bogʻlanadi.',
                )}
          </span>
        </div>

        <Textarea
          id="hs-inquiry-message"
          label={t('inquiry.message_label', 'Xabaringiz')}
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, MAX_LEN))}
          placeholder={t('inquiry.message_placeholder', 'Qiziqishingizni qisqacha yozing…')}
          rows={4}
          maxLength={MAX_LEN}
          helperText={`${message.length}/${MAX_LEN}`}
          required
          disabled={submitting}
        />

        {contactPhone ? (
          <a className="hs-phone-link" href={`tel:${contactPhone}`}>
            <Phone size={14} aria-hidden="true" />
            {t('inquiry.or_call', 'Yoki qoʻngʻiroq qiling')}: {contactPhone}
          </a>
        ) : null}

        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            {t('actions.cancel', 'Bekor qilish')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting || message.trim().length < 5 || !isSignedIn}
            isLoading={submitting}
          >
            {t('inquiry.submit', 'Yuborish')}
          </Button>
        </div>

        {!isSignedIn ? (
          <p className="hs-signin-hint" role="status">
            {t('inquiry.sign_in_hint', 'Soʻrov yuborish uchun tizimga kiring.')}
          </p>
        ) : null}
      </div>
    </Dialog>
  );
}
