/**
 * Static, legitimate design catalog for the garden.
 *
 * HONEST SCOPE: Environments and meditations are curated visual / structural
 * design content, not user-generated or per-account data — so they are static
 * config (no fake "user progress" lives here). All human-readable labels are
 * i18n keys resolved at render time; only structural facts (ids, categories,
 * durations, difficulty, emoji, gradient colours) are stored literally.
 *
 * Audio narration tracks for these meditations are NOT yet recorded. The page
 * therefore offers a real guided-breathing timer (useBreathingSession) as the
 * shippable experience and labels narration honestly as "being recorded".
 */

export type EnvCategory = 'uzbek' | 'nature' | 'abstract';

export interface GardenEnvironment {
  id: string;
  category: EnvCategory;
  emoji: string;
  /** i18n key suffix into garden:environments.items.<id>.{name,desc} */
  i18nKey: string;
  /** i18n key into garden:environments.moods.<mood> */
  mood: string;
  /** CSS gradient stops */
  colors: [string, string];
  /** when colors[0] is dark we need light text for contrast */
  darkSurface?: boolean;
}

export const ENVIRONMENTS: GardenEnvironment[] = [
  { id: 'samarqand', category: 'uzbek', emoji: '🕌', i18nKey: 'samarqand', mood: 'peaceful', colors: ['#f0fdf4', '#dcfce7'] },
  { id: 'registon', category: 'uzbek', emoji: '🌅', i18nKey: 'registon', mood: 'spiritual', colors: ['#fef3c7', '#fde68a'] },
  { id: 'bukhara', category: 'uzbek', emoji: '🏡', i18nKey: 'bukhara', mood: 'intimate', colors: ['#fef2f2', '#fce7f3'] },
  { id: 'tianshan', category: 'nature', emoji: '🏔️', i18nKey: 'tianshan', mood: 'majestic', colors: ['#eff6ff', '#dbeafe'] },
  { id: 'amudaryo', category: 'nature', emoji: '🌊', i18nKey: 'amudaryo', mood: 'flowing', colors: ['#ecfeff', '#cffafe'] },
  { id: 'chimgan', category: 'nature', emoji: '🌲', i18nKey: 'chimgan', mood: 'sheltered', colors: ['#f0fdf4', '#bbf7d0'] },
  { id: 'islands', category: 'abstract', emoji: '☁️', i18nKey: 'islands', mood: 'dreamy', colors: ['#f5f3ff', '#ede9fe'] },
  { id: 'underwater', category: 'abstract', emoji: '🐠', i18nKey: 'underwater', mood: 'deep', colors: ['#eff6ff', '#bfdbfe'] },
  { id: 'starscape', category: 'abstract', emoji: '🌌', i18nKey: 'starscape', mood: 'wonder', colors: ['#1e1b4b', '#312e81'], darkSurface: true },
  { id: 'mist', category: 'abstract', emoji: '🌫️', i18nKey: 'mist', mood: 'soft', colors: ['#f8fafc', '#f1f5f9'] },
];

export type MeditationLevel = 'beginner' | 'intermediate';

export interface GardenMeditation {
  id: string;
  category: string;
  /** seconds */
  duration: number;
  level: MeditationLevel;
  emoji: string;
  /** i18n key suffix into garden:meditations.items.<id>.{title,desc} */
  i18nKey: string;
}

export const MEDITATIONS: GardenMeditation[] = [
  { id: 'breath478', category: 'breathing', duration: 300, level: 'beginner', emoji: '🌬️', i18nKey: 'breath478' },
  { id: 'bodyScan', category: 'mindfulness', duration: 600, level: 'intermediate', emoji: '🧘', i18nKey: 'bodyScan' },
  { id: 'healingLight', category: 'visualization', duration: 900, level: 'beginner', emoji: '✨', i18nKey: 'healingLight' },
  { id: 'selfCompassion', category: 'loving_kindness', duration: 600, level: 'beginner', emoji: '💕', i18nKey: 'selfCompassion' },
  { id: 'sleepStory', category: 'sleep', duration: 1200, level: 'beginner', emoji: '🌙', i18nKey: 'sleepStory' },
  { id: 'painAcceptance', category: 'pain', duration: 600, level: 'intermediate', emoji: '🩹', i18nKey: 'painAcceptance' },
  { id: 'safePlace', category: 'anxiety', duration: 300, level: 'beginner', emoji: '🏠', i18nKey: 'safePlace' },
  { id: 'sunrise', category: 'depression', duration: 600, level: 'beginner', emoji: '🌅', i18nKey: 'sunrise' },
  { id: 'griefLove', category: 'grief', duration: 900, level: 'intermediate', emoji: '🕊️', i18nKey: 'griefLove' },
  { id: 'hereNow', category: 'mindfulness', duration: 180, level: 'beginner', emoji: '📍', i18nKey: 'hereNow' },
];

export type SensoryModeKey =
  | 'default'
  | 'autism'
  | 'adhd'
  | 'photophobia'
  | 'anxiety'
  | 'sensory';

export const SENSORY_MODES: { key: SensoryModeKey; icon: string }[] = [
  { key: 'default', icon: '🎯' },
  { key: 'autism', icon: '🧩' },
  { key: 'adhd', icon: '⚡' },
  { key: 'photophobia', icon: '🌚' },
  { key: 'anxiety', icon: '🫂' },
  { key: 'sensory', icon: '🎛️' },
];

/** Honest placeholder group-session themes (no fake live sessions / people). */
export const GROUP_SESSION_THEMES: { key: string; emoji: string }[] = [
  { key: 'morning', emoji: '🌅' },
  { key: 'midday', emoji: '☀️' },
  { key: 'evening', emoji: '🌙' },
  { key: 'friday', emoji: '🙏' },
];

export const MOODS: { value: number; emoji: string }[] = [
  { value: 1, emoji: '😢' },
  { value: 2, emoji: '😔' },
  { value: 3, emoji: '😐' },
  { value: 4, emoji: '🙂' },
  { value: 5, emoji: '😊' },
];
