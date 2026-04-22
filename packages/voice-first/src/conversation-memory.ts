/**
 * ConversationMemory — Tracks context across voice interactions within a session
 *
 * Enables multi-turn commands like:
 *   "Birinchi kursni ko'rsat" → (stores context: course)
 *   "Yozil" → (knows which course to enroll in)
 */

interface MemoryEntry {
  intent: string;
  target: string | null;
  parameters: Record<string, string | number | boolean>;
  timestamp: number;
}

/** Maximum entries to keep in memory */
const MAX_ENTRIES = 10;

export class ConversationMemory {
  private entries: MemoryEntry[] = [];
  private context: Record<string, string | number | boolean> = {};

  /** Get the last N entries */
  getRecent(count = 5): MemoryEntry[] {
    return this.entries.slice(-count);
  }

  /** Get a specific context value */
  getContext(key: string): string | number | boolean | undefined {
    return this.context[key];
  }

  /** Get all context */
  getAllContext(): Record<string, string | number | boolean> {
    return { ...this.context };
  }

  /** Record a new interaction */
  record(intent: string, target: string | null, parameters: Record<string, string | number | boolean>): void {
    const entry: MemoryEntry = {
      intent,
      target,
      parameters,
      timestamp: Date.now(),
    };

    this.entries.push(entry);

    // Trim to max
    if (this.entries.length > MAX_ENTRIES) {
      this.entries = this.entries.slice(-MAX_ENTRIES);
    }

    // Update context
    if (target) {
      this.context['lastTarget'] = target;
    }
    if (intent) {
      this.context['lastIntent'] = intent;
    }
    Object.entries(parameters).forEach(([k, v]) => {
      this.context[k] = v;
    });
  }

  /** Get last target (e.g., the course that was just viewed) */
  getLastTarget(): string | null {
    const lastEntry = this.entries[this.entries.length - 1];
    return lastEntry?.target ?? null;
  }

  /** Get last intent type */
  getLastIntent(): string | null {
    const lastEntry = this.entries[this.entries.length - 1];
    return lastEntry?.intent ?? null;
  }

  /** Clear all memory */
  clear(): void {
    this.entries = [];
    this.context = {};
  }

  /** Build context summary for AI intent classification */
  buildContextSummary(): string {
    if (this.entries.length === 0) return 'No previous commands.';

    const recent = this.getRecent(3);
    return recent.map((e) =>
      `[${e.intent}] target=${e.target ?? 'none'} params=${JSON.stringify(e.parameters)}`
    ).join(' → ');
  }
}
