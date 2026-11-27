import type {
  Difficulty,
  KeypadKind,
  LanguageCode,
  ModeId,
  ThemePreference,
} from '../../features/types.js';

/** Bump when the persisted shape changes; `migrate()` upgrades old data. */
export const STATE_VERSION = 1;

export interface Settings {
  theme: ThemePreference;
  language: LanguageCode;
  sound: boolean;
  haptics: boolean;
  defaultDifficulty: Difficulty;
  defaultCount: number;
  defaultKeypad: KeypadKind;
  defaultTimed: boolean;
  defaultSeconds: number;
}

export interface SessionRecord {
  id: string;
  at: number;
  day: string;
  mode: ModeId;
  difficulty: Difficulty;
  count: number;
  correct: number;
  incorrect: number;
  accuracy: number;
  totalMs: number;
  avgMs: number;
  fastestMs: number;
  fastestCorrectMs?: number;
  qpm?: number;
  xp: number;
  challenge: boolean;
}

export interface Bucket {
  correct: number;
  attempted: number;
}

export interface DailyRecord {
  date: string;
  score: number;
  count: number;
  correct: number;
  accuracy: number;
  completedAt: number;
}

export interface StreakState {
  current: number;
  best: number;
  lastDay: string;
  /** Distinct practice days, oldest first, capped for size. */
  days: string[];
}

export interface Profile {
  xp: number;
  totalSessions: number;
  totalQuestions: number;
  totalCorrect: number;
  totalMs: number;
  fastestMs: number;
  bestAccuracy: number;
  achievements: Record<string, number>;
  streak: StreakState;
  daily: Record<string, DailyRecord>;
  sessions: SessionRecord[];
  lessons: Record<string, number>;
  tables: Record<string, Bucket>;
  byCategory: Record<string, Bucket>;
  byDifficulty: Record<string, Bucket>;
  challengeStreak: number;
  lastChallengeDay: string;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  language: 'en',
  sound: true,
  haptics: true,
  defaultDifficulty: 'medium',
  defaultCount: 10,
  defaultKeypad: 'phone',
  defaultTimed: false,
  defaultSeconds: 120,
};

export function emptyStreak(): StreakState {
  return { current: 0, best: 0, lastDay: '', days: [] };
}

export function emptyProfile(): Profile {
  return {
    xp: 0,
    totalSessions: 0,
    totalQuestions: 0,
    totalCorrect: 0,
    totalMs: 0,
    fastestMs: 0,
    bestAccuracy: 0,
    achievements: {},
    streak: emptyStreak(),
    daily: {},
    sessions: [],
    lessons: {},
    tables: {},
    byCategory: {},
    byDifficulty: {},
    challengeStreak: 0,
    lastChallengeDay: '',
  };
}

/** Recent sessions are capped so the persisted blob stays small. */
export const MAX_SESSIONS = 400;
/** One year of daily challenge records. */
export const MAX_DAILY = 400;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asSettings(raw: unknown): Settings {
  if (!isObject(raw)) return { ...DEFAULT_SETTINGS };
  const merged = { ...DEFAULT_SETTINGS } as Settings & Record<string, unknown>;
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (raw[key] !== undefined) merged[key] = raw[key];
  }
  // Guard against values written by a future/older version.
  if (!['light', 'dark', 'system'].includes(String(merged.theme))) merged.theme = 'system';
  if (!['en', 'hi', 'bn'].includes(String(merged.language))) merged.language = 'en';
  if (!['phone', 'calculator'].includes(String(merged.defaultKeypad))) merged.defaultKeypad = 'phone';
  const count = Number(merged.defaultCount);
  merged.defaultCount = Number.isFinite(count) ? Math.min(200, Math.max(5, Math.round(count))) : 10;
  const seconds = Number(merged.defaultSeconds);
  merged.defaultSeconds = Number.isFinite(seconds) ? Math.min(900, Math.max(30, Math.round(seconds))) : 120;
  merged.sound = Boolean(merged.sound);
  merged.haptics = Boolean(merged.haptics);
  merged.defaultTimed = Boolean(merged.defaultTimed);
  return merged as Settings;
}

function asProfile(raw: unknown): Profile {
  const base = emptyProfile();
  if (!isObject(raw)) return base;

  const num = (value: unknown, fallback = 0) =>
    typeof value === 'number' && Number.isFinite(value) ? value : fallback;

  const bucketMap = (value: unknown): Record<string, Bucket> => {
    const out: Record<string, Bucket> = {};
    if (!isObject(value)) return out;
    for (const [k, v] of Object.entries(value)) {
      if (isObject(v)) out[k] = { correct: num(v.correct), attempted: num(v.attempted) };
    }
    return out;
  };

  const sessions: SessionRecord[] = Array.isArray(raw.sessions)
    ? raw.sessions.filter((s): s is SessionRecord => isObject(s) && typeof s.id === 'string')
    : [];

  const daily: Record<string, DailyRecord> = {};
  if (isObject(raw.daily)) {
    for (const [k, v] of Object.entries(raw.daily)) {
      if (isObject(v)) {
        daily[k] = {
          date: typeof v.date === 'string' ? v.date : k,
          score: num(v.score),
          count: num(v.count),
          correct: num(v.correct),
          accuracy: num(v.accuracy),
          completedAt: num(v.completedAt),
        };
      }
    }
  }

  const streakRaw = isObject(raw.streak) ? raw.streak : {};
  const days = Array.isArray(streakRaw.days)
    ? streakRaw.days.filter((d): d is string => typeof d === 'string')
    : [];

  const lessons: Record<string, number> = {};
  if (isObject(raw.lessons)) {
    for (const [k, v] of Object.entries(raw.lessons)) {
      if (typeof v === 'number') lessons[k] = v;
    }
  }

  const achievements: Record<string, number> = {};
  if (isObject(raw.achievements)) {
    for (const [k, v] of Object.entries(raw.achievements)) {
      if (typeof v === 'number') achievements[k] = v;
    }
  }

  return {
    xp: num(raw.xp),
    totalSessions: num(raw.totalSessions),
    totalQuestions: num(raw.totalQuestions),
    totalCorrect: num(raw.totalCorrect),
    totalMs: num(raw.totalMs),
    fastestMs: num(raw.fastestMs),
    bestAccuracy: num(raw.bestAccuracy),
    achievements,
    streak: {
      current: num(streakRaw.current),
      best: num(streakRaw.best),
      lastDay: typeof streakRaw.lastDay === 'string' ? streakRaw.lastDay : '',
      days,
    },
    daily,
    sessions,
    lessons,
    tables: bucketMap(raw.tables),
    byCategory: bucketMap(raw.byCategory),
    byDifficulty: bucketMap(raw.byDifficulty),
    challengeStreak: num(raw.challengeStreak),
    lastChallengeDay: typeof raw.lastChallengeDay === 'string' ? raw.lastChallengeDay : '',
  };
}

/**
 * Upgrades whatever was stored to the current shape. Unknown/corrupt data
 * degrades to defaults instead of crashing the app.
 */
export function migrate(raw: { settings?: string; profile?: string }): {
  settings: Settings;
  profile: Profile;
} {
  let settings = DEFAULT_SETTINGS;
  let profile = emptyProfile();

  try {
    if (raw.settings) {
      const parsed = JSON.parse(raw.settings) as { version?: number } & Record<string, unknown>;
      settings = asSettings(parsed);
    }
  } catch {
    settings = { ...DEFAULT_SETTINGS };
  }

  try {
    if (raw.profile) {
      const parsed = JSON.parse(raw.profile) as { version?: number } & Record<string, unknown>;
      profile = asProfile(parsed);
      // Future migrations switch on `parsed.version` here.
      if (typeof parsed.version === 'number' && parsed.version > STATE_VERSION) {
        profile = asProfile(parsed);
      }
    }
  } catch {
    profile = emptyProfile();
  }

  return { settings, profile };
}

export function serializeSettings(settings: Settings): string {
  return JSON.stringify({ version: STATE_VERSION, ...settings });
}

export function serializeProfile(profile: Profile): string {
  return JSON.stringify({ version: STATE_VERSION, ...profile });
}
