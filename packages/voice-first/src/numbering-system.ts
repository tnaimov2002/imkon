/**
 * NumberingSystem — Element numbering overlay for voice interaction
 *
 * "Tugmalarni sana" → assigns numbers to interactive elements
 * "Raqam 3" → clicks element #3
 *
 * Features:
 * - Scans DOM for focusable/interactive elements
 * - Assigns sequential numbers
 * - Returns numbered element map for overlay rendering
 * - MutationObserver for DOM changes
 */
import type { NumberedElement } from './types';

/** Selectors for interactive elements */
const INTERACTIVE_SELECTORS = [
  'a[href]',
  'button:not([disabled])',
  'input:not([type="hidden"]):not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[role="button"]:not([aria-disabled="true"])',
  '[role="link"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/** Check if element is visible */
function isVisible(el: HTMLElement): boolean {
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.top < window.innerHeight && rect.bottom > 0;
}

/** Get accessible label for element */
function getLabel(el: HTMLElement): string {
  // aria-label
  const ariaLabel = el.getAttribute('aria-label');
  if (ariaLabel) return ariaLabel;

  // aria-labelledby
  const labelledBy = el.getAttribute('aria-labelledby');
  if (labelledBy) {
    const labelEl = document.getElementById(labelledBy);
    if (labelEl?.textContent) return labelEl.textContent.trim();
  }

  // Inner text (truncated)
  const text = el.textContent?.trim() ?? '';
  if (text.length > 0) return text.substring(0, 50);

  // Input placeholder
  if (el instanceof HTMLInputElement) {
    return el.placeholder || el.name || el.type;
  }

  // Tag + type
  return `${el.tagName.toLowerCase()}`;
}

export class NumberingSystem {
  private elements: NumberedElement[] = [];
  private observer: MutationObserver | null = null;
  private isActive = false;
  private onChangeCallback: ((elements: NumberedElement[]) => void) | null = null;

  /** Whether numbering is currently active */
  get active(): boolean {
    return this.isActive;
  }

  /** Current numbered elements */
  get currentElements(): NumberedElement[] {
    return this.elements;
  }

  /** Set callback for when numbered elements change */
  onChange(callback: (elements: NumberedElement[]) => void): void {
    this.onChangeCallback = callback;
  }

  /** Activate numbering — scan and number all interactive elements */
  activate(): NumberedElement[] {
    this.isActive = true;
    this.scan();
    this.startObserving();
    return this.elements;
  }

  /** Deactivate numbering */
  deactivate(): void {
    this.isActive = false;
    this.stopObserving();
    this.elements = [];
    this.onChangeCallback?.([]);
  }

  /** Click element by number */
  clickByNumber(num: number): { success: boolean; label: string } {
    const item = this.elements.find((e) => e.number === num);
    if (!item) {
      return { success: false, label: `Raqam ${num} topilmadi` };
    }

    // Focus and click the element
    item.element.focus();
    item.element.click();

    this.deactivate();
    return { success: true, label: `${item.label} bosildi` };
  }

  /** Rescan elements (e.g., after DOM change) */
  rescan(): void {
    if (this.isActive) {
      this.scan();
    }
  }

  /** Destroy the system */
  destroy(): void {
    this.deactivate();
    this.onChangeCallback = null;
  }

  /* ── Private ── */

  private scan(): void {
    const allElements = document.querySelectorAll<HTMLElement>(INTERACTIVE_SELECTORS);
    const visible: NumberedElement[] = [];
    let num = 1;

    allElements.forEach((el) => {
      if (isVisible(el)) {
        visible.push({
          number: num,
          element: el,
          rect: el.getBoundingClientRect(),
          label: getLabel(el),
        });
        num++;
      }
    });

    this.elements = visible;
    this.onChangeCallback?.(visible);
  }

  private startObserving(): void {
    this.stopObserving();
    this.observer = new MutationObserver(() => {
      if (this.isActive) {
        // Debounced rescan
        requestAnimationFrame(() => this.scan());
      }
    });
    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'hidden', 'style'],
    });
  }

  private stopObserving(): void {
    this.observer?.disconnect();
    this.observer = null;
  }
}
