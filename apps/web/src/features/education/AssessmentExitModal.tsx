/**
 * AssessmentExitModal — Confirmation modal when exiting mid-assessment.
 * Supports both chat and quiz exit flows. No dark patterns.
 */
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { X, MessageSquare, Save, ArrowRight } from 'lucide-react';

interface AssessmentExitModalProps {
  open: boolean;
  onClose: () => void;
  onContinue: () => void;
  onSaveResume: () => void;
  onSkipToCatalog: () => void;
  variant: 'chat' | 'quiz';
  /** If true, show "almost done" message for users near completion */
  almostDone?: boolean;
}

export function AssessmentExitModal({
  open,
  onClose,
  onContinue,
  onSaveResume,
  onSkipToCatalog,
  variant,
  almostDone = false,
}: AssessmentExitModalProps) {
  const { t } = useTranslation('education');
  const modalRef = useRef<HTMLDivElement>(null);
  const firstBtnRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  // Focus trap + ESC + focus restore
  useEffect(() => {
    if (!open) return;
    // Remember what was focused before the dialog opened, restore it on close.
    triggerRef.current = document.activeElement as HTMLElement | null;
    firstBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
          'button, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      // Restore focus to the element that opened the dialog.
      triggerRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const title = variant === 'quiz' ? t('exit_modal.quiz_title') : t('exit_modal.title');
  const body = almostDone
    ? t('exit_modal.almost_done')
    : variant === 'quiz'
      ? t('exit_modal.quiz_body')
      : t('exit_modal.body');

  return (
    <div
      className="edu-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edu-exit-modal-title"
      aria-describedby="edu-exit-modal-body"
    >
      <div
        className="edu-modal"
        ref={modalRef}
        onClick={e => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          className="edu-modal__close"
          onClick={onClose}
          aria-label={t('exit_modal.close')}
        >
          <X size={18} aria-hidden="true" />
        </button>

        <h2 className="edu-modal__title" id="edu-exit-modal-title">{title}</h2>
        <p className="edu-modal__body" id="edu-exit-modal-body">{body}</p>

        <div className="edu-modal__actions">
          {/* Continue — secondary, but visually clear */}
          <button
            ref={firstBtnRef}
            className="edu-modal__btn edu-modal__btn--outline"
            onClick={onContinue}
          >
            <MessageSquare size={16} aria-hidden="true" />
            {t('exit_modal.continue')}
          </button>

          {/* Save and resume — primary */}
          <button
            className="edu-modal__btn edu-modal__btn--primary"
            onClick={onSaveResume}
          >
            <Save size={16} aria-hidden="true" />
            {t('exit_modal.save_resume')}
          </button>

          {/* Skip to catalog — primary, equally prominent */}
          <button
            className="edu-modal__btn edu-modal__btn--primary"
            onClick={onSkipToCatalog}
          >
            <ArrowRight size={16} aria-hidden="true" />
            {t('exit_modal.skip_to_catalog')}
          </button>
        </div>
      </div>
    </div>
  );
}
