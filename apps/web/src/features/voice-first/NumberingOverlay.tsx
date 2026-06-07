/**
 * NumberingOverlay — Portal-based overlay rendering numbered badges on interactive elements
 *
 * Renders numbered circles over each interactive element when "Tugmalarni sana"
 * is spoken. User says "Raqam 3" to click element #3.
 *
 * Positioning: badges are position:fixed and anchored to each element's live
 * viewport rect (getBoundingClientRect, which is already viewport-relative).
 * Rects are recomputed on scroll/resize via requestAnimationFrame so the
 * badges track their targets instead of drifting off when the page scrolls.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { NumberedElement } from '@imkon/voice-first';
import './voice-first.css';

interface NumberingOverlayProps {
  elements: NumberedElement[];
  onDismiss: () => void;
}

interface BadgePosition {
  number: number;
  label: string;
  top: number;
  left: number;
  visible: boolean;
}

const BADGE_OFFSET = 8;

function computePositions(elements: NumberedElement[]): BadgePosition[] {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  return elements.map((item) => {
    // Recompute the live rect so badges follow the element as the page scrolls.
    const rect = item.element.getBoundingClientRect();
    const onScreen = rect.bottom > 0 && rect.top < vh && rect.right > 0 && rect.left < vw;
    return {
      number: item.number,
      label: item.label,
      top: rect.top - BADGE_OFFSET,
      left: rect.left - BADGE_OFFSET,
      visible: onScreen && rect.width > 0 && rect.height > 0,
    };
  });
}

export function NumberingOverlay({ elements, onDismiss }: NumberingOverlayProps) {
  const { t } = useTranslation('voice');
  const [positions, setPositions] = useState<BadgePosition[]>(() => computePositions(elements));
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const schedule = () => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        setPositions(computePositions(elements));
      });
    };

    // Initial sync after mount (layout may have shifted since render).
    schedule();

    window.addEventListener('scroll', schedule, { passive: true, capture: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      // Match the capture phase used on add so the listener is removed cleanly.
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [elements]);

  return createPortal(
    <div className="vf-numbering" onClick={onDismiss} role="presentation">
      {/* Semi-transparent backdrop */}
      <div className="vf-numbering__backdrop" aria-hidden="true" />

      {/* Number badges — position:fixed, viewport-relative */}
      {positions.map((pos) =>
        pos.visible ? (
          <div
            key={pos.number}
            className="vf-numbering__badge"
            style={{ top: `${pos.top}px`, left: `${pos.left}px` }}
            aria-label={t('numbering.badge_label', { number: pos.number, label: pos.label })}
          >
            {pos.number}
          </div>
        ) : null
      )}

      {/* Instruction */}
      <div className="vf-numbering__hint" role="status" aria-live="polite">
        {t('numbering.instruction')}
      </div>
    </div>,
    document.body
  );
}
