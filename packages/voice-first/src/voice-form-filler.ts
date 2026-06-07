/**
 * VoiceFormFiller — Fills forms through voice dialogue
 *
 * Modes:
 * - Sequential: reads field → waits for input → confirms → next field
 * - Natural language: parses multi-field input in one utterance
 *
 * Features:
 * - Identifies all form fields on page
 * - Reads labels aloud
 * - Fills text/select/checkbox inputs
 * - Sensitive field handling
 */
import type { VoiceFormField } from './types';

/** Scan page for form fields */
function scanFormFields(): VoiceFormField[] {
  const fields: VoiceFormField[] = [];
  const inputs = document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
    'input:not([type="hidden"]):not([type="submit"]):not([disabled]), textarea:not([disabled]), select:not([disabled])'
  );

  let index = 0;
  inputs.forEach((el) => {
    // Check visibility
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const label = getFieldLabel(el);
    const type = el instanceof HTMLInputElement ? el.type : el.tagName.toLowerCase();

    fields.push({
      element: el,
      label,
      type,
      required: el.required || el.getAttribute('aria-required') === 'true',
      index,
    });
    index++;
  });

  return fields;
}

/** Get human-readable label for a form field */
function getFieldLabel(el: HTMLElement): string {
  // 1. Explicit <label> via htmlFor
  if (el.id) {
    const label = document.querySelector(`label[for="${el.id}"]`);
    if (label?.textContent) return label.textContent.trim();
  }

  // 2. aria-label
  const ariaLabel = el.getAttribute('aria-label');
  if (ariaLabel) return ariaLabel;

  // 3. aria-labelledby
  const labelledBy = el.getAttribute('aria-labelledby');
  if (labelledBy) {
    const parts = labelledBy.split(' ').map(id => document.getElementById(id)?.textContent?.trim()).filter(Boolean);
    if (parts.length > 0) return parts.join(' ');
  }

  // 4. Parent label
  const parentLabel = el.closest('label');
  if (parentLabel?.textContent) {
    const text = parentLabel.textContent.trim();
    if (text) return text;
  }

  // 5. Placeholder
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    if (el.placeholder) return el.placeholder;
  }

  // 6. Name attribute
  const name = el.getAttribute('name');
  if (name) return name.replace(/[_-]/g, ' ');

  return 'Noma\'lum maydon';
}

export class VoiceFormFiller {
  private fields: VoiceFormField[] = [];
  private currentFieldIndex = -1;
  private isActive = false;
  private onPromptCallback: ((prompt: string) => void) | null = null;
  private onFieldChangeCallback: ((field: VoiceFormField | null) => void) | null = null;
  private onCompleteCallback: (() => void) | null = null;

  /** Whether form filling mode is active */
  get active(): boolean {
    return this.isActive;
  }

  /** Current field being filled */
  get currentField(): VoiceFormField | null {
    if (this.currentFieldIndex < 0 || this.currentFieldIndex >= this.fields.length) return null;
    return this.fields[this.currentFieldIndex] ?? null;
  }

  /** All detected fields */
  get allFields(): VoiceFormField[] {
    return [...this.fields];
  }

  /** Set callbacks */
  onPrompt(cb: (prompt: string) => void): void { this.onPromptCallback = cb; }
  onFieldChange(cb: (field: VoiceFormField | null) => void): void { this.onFieldChangeCallback = cb; }
  onComplete(cb: () => void): void { this.onCompleteCallback = cb; }

  /** Start sequential form filling */
  start(): { fieldCount: number; firstFieldLabel: string } {
    this.fields = scanFormFields();
    this.isActive = true;

    if (this.fields.length === 0) {
      this.isActive = false;
      return { fieldCount: 0, firstFieldLabel: '' };
    }

    this.currentFieldIndex = 0;
    this.focusCurrentField();

    return {
      fieldCount: this.fields.length,
      firstFieldLabel: this.fields[0]?.label ?? '',
    };
  }

  /** Fill current field with a value */
  fillCurrent(value: string): { success: boolean; label: string } {
    const field = this.currentField;
    if (!field) return { success: false, label: 'Hech qanday maydon tanlanmagan' };

    return this.fillField(field, value);
  }

  /** Move to next field */
  nextField(): { hasNext: boolean; label: string } {
    if (this.currentFieldIndex < this.fields.length - 1) {
      this.currentFieldIndex++;
      this.focusCurrentField();
      return { hasNext: true, label: this.fields[this.currentFieldIndex]?.label ?? '' };
    }

    this.isActive = false;
    this.onCompleteCallback?.();
    return { hasNext: false, label: 'Barcha maydonlar to\'ldirildi' };
  }

  /** Move to previous field */
  prevField(): { hasPrev: boolean; label: string } {
    if (this.currentFieldIndex > 0) {
      this.currentFieldIndex--;
      this.focusCurrentField();
      return { hasPrev: true, label: this.fields[this.currentFieldIndex]?.label ?? '' };
    }
    return { hasPrev: false, label: 'Bu birinchi maydon' };
  }

  /**
   * Actually submit the form the user has been filling by voice.
   *
   * Resolution order:
   *   1. The <form> that owns the current/first detected field — use
   *      form.requestSubmit() so native validation + the submit event fire.
   *   2. A submit button inside that form (requestSubmit(button)) when present,
   *      so the correct submitter/value is used.
   *   3. Fallback: the page's primary submit button (click()).
   *
   * Returns whether a submit was actually triggered. The caller must only
   * announce success when `submitted` is true.
   */
  submit(): { submitted: boolean; reason: 'requested' | 'clicked' | 'no_form' | 'no_submitter' } {
    const owningForm = this.findOwningForm();

    if (owningForm) {
      const submitter = this.findSubmitButton(owningForm);
      try {
        if (typeof owningForm.requestSubmit === 'function') {
          // requestSubmit triggers native validation + the submit event,
          // unlike form.submit() which bypasses both.
          if (submitter) {
            owningForm.requestSubmit(submitter);
          } else {
            owningForm.requestSubmit();
          }
          this.stop();
          return { submitted: true, reason: 'requested' };
        }
        // Older engines: click the submit button so the submit event fires.
        if (submitter) {
          submitter.click();
          this.stop();
          return { submitted: true, reason: 'clicked' };
        }
      } catch {
        // fall through to global fallback below
      }
    }

    // Fallback: a primary submit control anywhere on the page.
    const globalSubmit = this.findGlobalSubmitButton();
    if (globalSubmit) {
      globalSubmit.click();
      this.stop();
      return { submitted: true, reason: 'clicked' };
    }

    return { submitted: false, reason: owningForm ? 'no_submitter' : 'no_form' };
  }

  /** Stop form filling mode */
  stop(): void {
    this.isActive = false;
    this.currentFieldIndex = -1;
    this.fields = [];
    this.onFieldChangeCallback?.(null);
  }

  /** Destroy */
  destroy(): void {
    this.stop();
    this.onPromptCallback = null;
    this.onFieldChangeCallback = null;
    this.onCompleteCallback = null;
  }

  /* ── Private ── */

  private fillField(field: VoiceFormField, value: string): { success: boolean; label: string } {
    const el = field.element;

    try {
      if (el instanceof HTMLSelectElement) {
        return this.fillSelect(el, value, field.label);
      }

      if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) {
        return this.fillCheckbox(el, value, field.label);
      }

      // Text/number/email/etc.
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype, 'value'
      )?.set ?? Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype, 'value'
      )?.set;

      if (nativeInputValueSetter) {
        nativeInputValueSetter.call(el, value);
      } else {
        (el as HTMLInputElement).value = value;
      }

      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));

      return { success: true, label: `${field.label}: "${value}" kiritildi` };
    } catch {
      return { success: false, label: `${field.label} maydoniga yozib bo'lmadi` };
    }
  }

  private fillSelect(el: HTMLSelectElement, value: string, fieldLabel: string): { success: boolean; label: string } {
    const lower = value.toLowerCase();
    const option = Array.from(el.options).find((opt) =>
      opt.text.toLowerCase().includes(lower) || opt.value.toLowerCase() === lower
    );

    if (option) {
      el.value = option.value;
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return { success: true, label: `${fieldLabel}: "${option.text}" tanlandi` };
    }

    const options = Array.from(el.options).map((o) => o.text).join(', ');
    return { success: false, label: `"${value}" topilmadi. Variantlar: ${options}` };
  }

  private fillCheckbox(el: HTMLInputElement, value: string, fieldLabel: string): { success: boolean; label: string } {
    const positives = ['ha', 'true', '1', 'tasdiq', "to'g'ri"];
    const shouldCheck = positives.includes(value.toLowerCase());
    el.checked = shouldCheck;
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return { success: true, label: `${fieldLabel}: ${shouldCheck ? 'belgilandi' : 'olib tashlandi'}` };
  }

  /** The <form> that owns the field we are filling (or the first field). */
  private findOwningForm(): HTMLFormElement | null {
    const anchor = this.currentField ?? this.fields[0] ?? null;
    if (!anchor) return null;
    const el = anchor.element;
    // The .form property is the authoritative owner (respects the form="" attr).
    if (el.form) return el.form;
    return el.closest('form');
  }

  /** A submit-capable control inside the given form. */
  private findSubmitButton(form: HTMLFormElement): HTMLButtonElement | HTMLInputElement | null {
    const explicit = form.querySelector<HTMLButtonElement | HTMLInputElement>(
      'button[type="submit"]:not([disabled]), input[type="submit"]:not([disabled])'
    );
    if (explicit) return explicit;
    // A <button> with no type defaults to submit inside a form.
    const candidates = Array.from(form.querySelectorAll<HTMLButtonElement>('button:not([disabled])'));
    const implicit = candidates.find((b) => {
      const type = (b.getAttribute('type') ?? '').toLowerCase();
      return type === '' || type === 'submit';
    });
    return implicit ?? null;
  }

  /** A visible primary submit control anywhere on the page (last resort). */
  private findGlobalSubmitButton(): HTMLButtonElement | HTMLInputElement | null {
    const candidates = Array.from(
      document.querySelectorAll<HTMLButtonElement | HTMLInputElement>(
        'button[type="submit"]:not([disabled]), input[type="submit"]:not([disabled])'
      )
    );
    const visible = candidates.find((el) => {
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
    return visible ?? null;
  }

  private focusCurrentField(): void {
    const field = this.currentField;
    if (field) {
      field.element.focus();
      field.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      this.onFieldChangeCallback?.(field);
      this.onPromptCallback?.(`${field.label}${field.required ? ' (majburiy)' : ''}`);
    }
  }
}
