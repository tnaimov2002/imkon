/**
 * Static developmental-milestone catalog for the Bolalar tracker.
 *
 * These are stable milestone definitions (key + developmental area + typical age
 * band). The achieved/not-achieved state is persisted per child in
 * public.child_milestones (keyed by milestone_key). Labels/descriptions are
 * resolved through i18n at render time (keys live under the `bolalar` namespace:
 * `milestoneDefs.<key>.title` / `.desc`), so the catalog itself carries no
 * user-facing strings.
 *
 * area values MUST match the child_milestones.area CHECK domain:
 *   general | motor | speech | social | cognitive | self_care
 */

import type { MilestoneArea } from './bolalarApi';

export interface MilestoneDef {
  /** stable persistence key (never translated) */
  key: string;
  area: MilestoneArea;
  /** typical age band, shown as-is (locale-agnostic numeric range) */
  ageRange: string;
}

/** Areas surfaced as filter chips (excludes 'general' which is the fallback bucket). */
export const TRACKER_AREAS: MilestoneArea[] = [
  'speech',
  'motor',
  'social',
  'cognitive',
  'self_care',
];

export const MILESTONE_CATALOG: MilestoneDef[] = [
  { key: 'speech_first_words', area: 'speech', ageRange: '12-18' },
  { key: 'speech_two_word', area: 'speech', ageRange: '18-24' },
  { key: 'speech_three_word', area: 'speech', ageRange: '24-36' },
  { key: 'motor_independent_walk', area: 'motor', ageRange: '12-18' },
  { key: 'motor_stairs', area: 'motor', ageRange: '18-24' },
  { key: 'motor_run', area: 'motor', ageRange: '24-36' },
  { key: 'social_smile_response', area: 'social', ageRange: '2-6' },
  { key: 'social_peer_play', area: 'social', ageRange: '24-36' },
  { key: 'cognitive_colors', area: 'cognitive', ageRange: '24-36' },
  { key: 'self_care_spoon', area: 'self_care', ageRange: '18-24' },
];
