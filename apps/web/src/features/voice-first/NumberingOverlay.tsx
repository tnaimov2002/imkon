/**
 * NumberingOverlay — Portal-based overlay rendering numbered badges on interactive elements
 *
 * Renders numbered circles over each interactive element when "Tugmalarni sana" is spoken.
 * User says "Raqam 3" to click element #3.
 */
import { createPortal } from 'react-dom';
import type { NumberedElement } from '@imkon/voice-first';
import './voice-first.css';

interface NumberingOverlayProps {
  elements: NumberedElement[];
  onDismiss: () => void;
}

export function NumberingOverlay({ elements, onDismiss }: NumberingOverlayProps) {
  return createPortal(
    <div className="vf-numbering" onClick={onDismiss} role="presentation">
      {/* Semi-transparent backdrop */}
      <div className="vf-numbering__backdrop" aria-hidden="true" />

      {/* Number badges */}
      {elements.map((item) => (
        <div
          key={item.number}
          className="vf-numbering__badge"
          style={{
            top: `${item.rect.top + window.scrollY - 8}px`,
            left: `${item.rect.left + window.scrollX - 8}px`,
          }}
          aria-label={`Raqam ${item.number}: ${item.label}`}
        >
          {item.number}
        </div>
      ))}

      {/* Instruction */}
      <div className="vf-numbering__hint" role="status" aria-live="polite">
        Raqamni ayting (masalan: &quot;Raqam 3&quot;) yoki bosing
      </div>
    </div>,
    document.body
  );
}
