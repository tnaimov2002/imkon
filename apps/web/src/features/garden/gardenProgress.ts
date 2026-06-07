/**
 * Garden progress persistence (localStorage).
 *
 * HONEST SCOPE: There is no dedicated garden-progress table, and
 * acc_usage_telemetry exposes no jsonb payload column to hold structured
 * progress (grown plants, streak, minutes). Until a real table exists, progress
 * is stored on THIS DEVICE only via localStorage and is keyed per user so it
 * does not leak across accounts. It does NOT sync across devices. The UI states
 * this plainly. A backend table request is recorded in
 * audit/raw/shared-requests-garden.md.
 *
 * Progress is only ever EARNED from genuinely completed sessions — never
 * pre-populated. A brand-new user starts with an empty garden (zero plants,
 * zero streak) which is the honest fresh-start state.
 */

const STORAGE_PREFIX = 'imkon.garden.progress.';
const MS_PER_DAY = 86_400_000;

export interface GrownPlant {
  /** stable id for React keys */
  id: string;
  /** i18n key into garden:plants.species.* for the species name */
  speciesKey: string;
  emoji: string;
  /** ISO date the plant was grown */
  grownAt: string;
  /** i18n key into garden:plants.source.* describing how it was earned */
  sourceKey: string;
}

export interface GardenProgress {
  plants: GrownPlant[];
  sessionsCompleted: number;
  totalMinutes: number;
  /** consecutive-day streak */
  streak: number;
  /** ISO date (yyyy-mm-dd) of the last session, for streak math */
  lastSessionDate: string | null;
}

export const EMPTY_PROGRESS: GardenProgress = {
  plants: [],
  sessionsCompleted: 0,
  totalMinutes: 0,
  streak: 0,
  lastSessionDate: null,
};

/** Species rotated through as plants are grown — purely visual labels. */
const PLANT_SPECIES: { speciesKey: string; emoji: string }[] = [
  { speciesKey: 'tulip', emoji: '🌷' },
  { speciesKey: 'rose', emoji: '🌹' },
  { speciesKey: 'sprout', emoji: '🌱' },
  { speciesKey: 'herb', emoji: '🌿' },
  { speciesKey: 'sunflower', emoji: '🌻' },
  { speciesKey: 'blossom', emoji: '🌸' },
  { speciesKey: 'tree', emoji: '🌳' },
  { speciesKey: 'cactus', emoji: '🌵' },
];

function storageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`;
}

function toDateOnly(iso: string): string {
  return iso.slice(0, 10);
}

function dayDiff(a: string, b: string): number {
  const da = new Date(`${a}T00:00:00Z`).getTime();
  const db = new Date(`${b}T00:00:00Z`).getTime();
  return Math.round((db - da) / MS_PER_DAY);
}

export function loadProgress(userId: string): GardenProgress {
  if (typeof localStorage === 'undefined') return EMPTY_PROGRESS;
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<GardenProgress>;
    return {
      plants: Array.isArray(parsed.plants) ? parsed.plants : [],
      sessionsCompleted: typeof parsed.sessionsCompleted === 'number' ? parsed.sessionsCompleted : 0,
      totalMinutes: typeof parsed.totalMinutes === 'number' ? parsed.totalMinutes : 0,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      lastSessionDate: typeof parsed.lastSessionDate === 'string' ? parsed.lastSessionDate : null,
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

function writeProgress(userId: string, progress: GardenProgress): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(progress));
  } catch {
    /* storage full / disabled — progress simply won't persist this session */
  }
}

/**
 * Record a genuinely completed session. Returns the NEW progress (immutable:
 * the input is never mutated) so callers can re-render. Grows exactly one plant
 * per completed session and updates streak math honestly based on calendar days.
 */
export function recordCompletedSession(
  userId: string,
  input: { minutes: number; sourceKey: string },
): GardenProgress {
  const prev = loadProgress(userId);
  const today = toDateOnly(new Date().toISOString());

  let streak = prev.streak;
  if (prev.lastSessionDate === null) {
    streak = 1;
  } else {
    const diff = dayDiff(prev.lastSessionDate, today);
    if (diff === 0) {
      streak = Math.max(prev.streak, 1); // same day — keep streak
    } else if (diff === 1) {
      streak = prev.streak + 1; // consecutive day
    } else {
      streak = 1; // gap — reset
    }
  }

  const species = PLANT_SPECIES[prev.plants.length % PLANT_SPECIES.length]!;
  const newPlant: GrownPlant = {
    id: `${Date.now()}-${prev.plants.length}`,
    speciesKey: species.speciesKey,
    emoji: species.emoji,
    grownAt: new Date().toISOString(),
    sourceKey: input.sourceKey,
  };

  const next: GardenProgress = {
    plants: [newPlant, ...prev.plants],
    sessionsCompleted: prev.sessionsCompleted + 1,
    totalMinutes: prev.totalMinutes + Math.max(0, Math.round(input.minutes)),
    streak,
    lastSessionDate: today,
  };

  writeProgress(userId, next);
  return next;
}
