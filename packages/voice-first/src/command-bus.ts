/**
 * VoiceCommandBus — Event bus for voice intents
 *
 * Features:
 * - Command registration with patterns + keywords
 * - Context-scoped commands (active per route)
 * - Global commands (always active)
 * - Priority system for disambiguation
 */
import type { VoiceCommand, VoiceCommandCategory, VoiceIntentType } from './types';

type CommandHandler = (intent: { target: string | null; parameters: Record<string, string | number | boolean> }) => void;

interface RegisteredHandler {
  command: VoiceCommand;
  handler: CommandHandler;
}

export class VoiceCommandBus {
  private handlers: RegisteredHandler[] = [];
  private currentRoute = '/';

  /** Set the current route (for context-scoped commands) */
  setRoute(route: string): void {
    this.currentRoute = route;
  }

  /** Register a voice command with its handler */
  register(command: VoiceCommand, handler: CommandHandler): () => void {
    const registered: RegisteredHandler = { command, handler };
    this.handlers.push(registered);

    // Return unregister function
    return () => {
      this.handlers = this.handlers.filter((h) => h !== registered);
    };
  }

  /** Register multiple commands at once */
  registerBatch(
    commands: Array<{ command: VoiceCommand; handler: CommandHandler }>
  ): () => void {
    const unregisters = commands.map(({ command, handler }) =>
      this.register(command, handler)
    );
    return () => unregisters.forEach((u) => u());
  }

  /** Dispatch an intent to the matching handler */
  dispatch(intentType: VoiceIntentType, target: string | null, parameters: Record<string, string | number | boolean>): boolean {
    const handler = this.findHandler(intentType);
    if (handler) {
      handler.handler({ target, parameters });
      return true;
    }
    return false;
  }

  /** Get all commands active for the current route */
  getActiveCommands(): VoiceCommand[] {
    return this.handlers
      .filter(({ command }) => this.isCommandActive(command))
      .map(({ command }) => command)
      .sort((a, b) => b.priority - a.priority);
  }

  /** Get commands grouped by category */
  getGroupedCommands(): Record<VoiceCommandCategory, VoiceCommand[]> {
    const groups: Record<VoiceCommandCategory, VoiceCommand[]> = {
      navigation: [],
      content: [],
      forms: [],
      system: [],
      search: [],
      ai: [],
    };

    for (const cmd of this.getActiveCommands()) {
      groups[cmd.category].push(cmd);
    }

    return groups;
  }

  /** Unregister a command by its ID */
  unregister(commandId: string): void {
    this.handlers = this.handlers.filter((h) => h.command.id !== commandId);
  }

  /** Clear all registered handlers */
  clear(): void {
    this.handlers = [];
  }

  /* ── Private ── */

  private findHandler(intentType: VoiceIntentType): RegisteredHandler | null {
    const matches = this.handlers
      .filter(({ command }) =>
        command.intentType === intentType && this.isCommandActive(command)
      )
      .sort((a, b) => b.command.priority - a.command.priority);

    return matches[0] ?? null;
  }

  private isCommandActive(command: VoiceCommand): boolean {
    // Global commands (no route restriction)
    if (command.activeRoutes.length === 0) return true;

    // Check if current route matches any active route pattern
    return command.activeRoutes.some((pattern) => {
      if (pattern.endsWith('*')) {
        return this.currentRoute.startsWith(pattern.slice(0, -1));
      }
      return this.currentRoute === pattern;
    });
  }
}
