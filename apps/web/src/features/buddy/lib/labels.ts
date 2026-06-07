/**
 * labels — maps buddy enum codes to i18n keys, so persisted codes stay stable
 * (English snake_case) while the UI shows localized copy in all four locales.
 */
import type {
  DisabilityCategory,
  LifeStage,
  CommunicationStyle,
  HelpArea,
  UzRegion,
  BuddyMatchStatus,
} from './buddyApi';

export const disabilityKey = (c: DisabilityCategory): string => `enums.disability.${c}`;
export const lifeStageKey = (c: LifeStage): string => `enums.lifeStage.${c}`;
export const commStyleKey = (c: CommunicationStyle): string => `enums.commStyle.${c}`;
export const helpAreaKey = (c: HelpArea): string => `enums.helpArea.${c}`;
export const regionKey = (c: UzRegion): string => `enums.region.${c}`;
export const matchStatusKey = (s: BuddyMatchStatus): string => `enums.status.${s}`;

/** Emoji faces for a 1-5 mood scale (index 0 unused so mood maps 1:1). */
export const MOOD_FACES = ['', '😞', '😐', '🙂', '😃', '😄'] as const;
export function moodFace(level: number): string {
  return MOOD_FACES[Math.min(Math.max(level, 1), 5)] ?? '🙂';
}
