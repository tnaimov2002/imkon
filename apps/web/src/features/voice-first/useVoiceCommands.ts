/**
 * useVoiceCommands — Register page-specific voice commands
 *
 * Each module page calls this hook to declare its own voice commands.
 * Commands are auto-deregistered on unmount.
 *
 * Re-registration is keyed on the route scope AND a stable signature of the
 * command ids, so pages that build a fresh commands array (e.g. inline command
 * sets that close over state) get their handlers refreshed instead of leaving
 * a stale closure registered on the global bus. The previous ids are always
 * unregistered before the new set is registered, preventing duplicate handlers.
 *
 * Usage:
 * ```tsx
 * useVoiceCommands([
 *   { id: 'edu-start', patterns: ["kursga yozilish"], action: () => enroll(), ... }
 * ], '/dashboard/education');
 * ```
 */
import { useEffect, useRef } from 'react';
import { useVoiceFirst } from './VoiceFirstProvider';
import type { VoiceCommand } from '@imkon/voice-first';

export function useVoiceCommands(
  commands: VoiceCommand[],
  routeScope?: string
): void {
  const { registerCommands, unregisterCommands } = useVoiceFirst();
  const idsRef = useRef<string[]>([]);
  // Stable signature: re-run when the set of command ids (or the scope) changes.
  const signature = `${routeScope ?? ''}|${commands.map((c) => c.id).join(',')}`;
  // Keep the latest commands without making them an effect dependency (we key
  // on the signature instead, so identity churn of the array doesn't thrash).
  const commandsRef = useRef(commands);
  commandsRef.current = commands;

  useEffect(() => {
    // Clean up any previously registered ids before re-registering.
    if (idsRef.current.length > 0) {
      unregisterCommands(idsRef.current);
      idsRef.current = [];
    }

    const scoped = routeScope
      ? commandsRef.current.map((cmd) => ({ ...cmd, routeScope }))
      : commandsRef.current;

    registerCommands(scoped);
    idsRef.current = scoped.map((c) => c.id);

    return () => {
      unregisterCommands(idsRef.current);
      idsRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);
}
