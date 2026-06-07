/**
 * TourismDialog — accessible modal dialog primitive for IMKON Sayohat.
 *
 * WCAG 2.2 (AAA-minded):
 *  - role="dialog" + aria-modal="true" + aria-labelledby wired to a unique
 *    useId() title (no hardcoded duplicate ids), optional aria-describedby.
 *  - Focus trap: Tab / Shift+Tab cycle within the dialog.
 *  - Escape closes; focus is restored to the trigger element on close.
 *  - Initial focus moves into the dialog on open; body scroll is locked.
 *  - Close button + backdrop click both dismiss; all labels are i18n-supplied.
 */
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { X } from 'lucide-react';

interface TourismDialogProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  closeLabel: string;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function TourismDialog({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  closeLabel,
}: TourismDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  // Capture the trigger element, move focus into the dialog, restore on close.
  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;

    const node = dialogRef.current;
    if (node) {
      const focusables = node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      const first = focusables[0];
      if (first) {
        first.focus();
      } else {
        node.focus();
      }
    }

    return () => {
      previouslyFocused.current?.focus?.();
    };
  }, [open]);

  // Lock body scroll while open.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;

      const node = dialogRef.current;
      if (!node) return;
      const focusables = Array.from(
        node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (focusables.length === 0) {
        e.preventDefault();
        node.focus();
        return;
      }
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      const active = document.activeElement;

      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [onClose],
  );

  if (!open) return null;

  return (
    <div
      className="tr-modal-backdrop"
      onMouseDown={(e) => {
        // Close only when the backdrop itself (not its children) is clicked.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="tr-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <div className="tr-modal-header">
          <h2 id={titleId} className="tr-modal-title">
            {title}
          </h2>
          <button
            type="button"
            className="tr-modal-close"
            onClick={onClose}
            aria-label={closeLabel}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {description && (
          <p id={descId} className="tr-modal-desc">
            {description}
          </p>
        )}
        <div className="tr-modal-body">{children}</div>
        {footer && <div className="tr-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
