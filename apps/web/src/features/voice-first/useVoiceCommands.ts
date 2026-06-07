/**
 * useVoiceCommands — Register page-specific voice commands
 *
 * Each module page calls this hook to declare its own voice commands.
 * Commands are auto-deregistered on unmount.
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

  useEffect(() => {
    // Scope commands to current route if provided
    const scoped = routeScope
      ? commands.map((cmd) => ({ ...cmd, routeScope }))
      : commands;

    registerCommands(scoped);
    idsRef.current = scoped.map((c) => c.id);

    return () => {
      unregisterCommands(idsRef.current);
    };
    // Only re-register when route scope changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeScope]);
}
