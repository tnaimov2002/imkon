/**
 * ConfirmationManager — Voice yes/no dialogue for destructive actions
 *
 * Features:
 * - Yes ("Ha") / No ("Yo'q") voice recognition
 * - Timeout with re-prompt
 * - Visual + audio feedback
 * - Promise-based API
 */

/** Confirmation result */
export type ConfirmationResult = 'confirmed' | 'cancelled' | 'timeout';

interface PendingConfirmation {
  prompt: string;
  resolve: (result: ConfirmationResult) => void;
  timeoutId: ReturnType<typeof setTimeout>;
  attempts: number;
}

/** Timeout before re-prompting (ms) */
const PROMPT_TIMEOUT_MS = 10_000;
/** Maximum re-prompts before cancelling */
const MAX_ATTEMPTS = 3;

export class ConfirmationManager {
  private pending: PendingConfirmation | null = null;
  private onPromptCallback: ((prompt: string) => void) | null = null;
  private onDismissCallback: (() => void) | null = null;

  /** Whether a confirmation is currently pending */
  get isPending(): boolean {
    return this.pending !== null;
  }

  /** Current prompt text */
  get currentPrompt(): string {
    return this.pending?.prompt ?? '';
  }

  /** Set callback for showing prompt UI */
  onPrompt(callback: (prompt: string) => void): void {
    this.onPromptCallback = callback;
  }

  /** Set callback for dismissing prompt UI */
  onDismiss(callback: () => void): void {
    this.onDismissCallback = callback;
  }

  /** Request confirmation from user via voice */
  confirm(prompt: string): Promise<ConfirmationResult> {
    // Cancel any existing confirmation
    this.cancel();

    return new Promise<ConfirmationResult>((resolve) => {
      const timeoutId = setTimeout(() => {
        this.handleTimeout();
      }, PROMPT_TIMEOUT_MS);

      this.pending = {
        prompt,
        resolve,
        timeoutId,
        attempts: 1,
      };

      this.onPromptCallback?.(prompt);
    });
  }

  /** Handle voice response to confirmation */
  handleResponse(isConfirmed: boolean): void {
    if (!this.pending) return;

    const { resolve, timeoutId } = this.pending;
    clearTimeout(timeoutId);

    this.pending = null;
    this.onDismissCallback?.();

    resolve(isConfirmed ? 'confirmed' : 'cancelled');
  }

  /** Cancel pending confirmation */
  cancel(): void {
    if (this.pending) {
      clearTimeout(this.pending.timeoutId);
      this.pending.resolve('cancelled');
      this.pending = null;
      this.onDismissCallback?.();
    }
  }

  /** Destroy manager */
  destroy(): void {
    this.cancel();
    this.onPromptCallback = null;
    this.onDismissCallback = null;
  }

  /* ── Private ── */

  private handleTimeout(): void {
    if (!this.pending) return;

    this.pending.attempts++;

    if (this.pending.attempts > MAX_ATTEMPTS) {
      // Give up — cancel
      const { resolve } = this.pending;
      this.pending = null;
      this.onDismissCallback?.();
      resolve('timeout');
      return;
    }

    // Re-prompt
    const timeoutId = setTimeout(() => {
      this.handleTimeout();
    }, PROMPT_TIMEOUT_MS);

    this.pending.timeoutId = timeoutId;
    this.onPromptCallback?.(`${this.pending.prompt}\n(Ha yoki Yo'q deb javob bering)`);
  }
}
