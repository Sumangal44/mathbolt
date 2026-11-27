import type { Difficulty, ModeId, WorkoutSummary } from '../../features/types.js';

export const DIFFICULTY_MULTIPLIER: Record<Difficulty, number> = {
  easy: 1,
  medium: 1.25,
  hard: 1.5,
  challenging: 1.75,
  expert: 2,
};

/** XP granted per correct answer before multipliers. */
const BASE_XP_PER_CORRECT = 10;
const ACCURACY_BONUS_CAP = 100;
const SPEED_BONUS_CAP = 60;
const PERFECT_BONUS = 40;

export function scoreFor(correct: number, total: number, difficulty: Difficulty): number {
  const base = correct * 100;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  return Math.round(base * (0.6 + accuracy / 250) * DIFFICULTY_MULTIPLIER[difficulty]);
}

/**
 * XP blends raw volume with quality: accuracy matters more than speed, and a
 * flawless run is rewarded without ever making the app feel like a slot
 * machine.
 */
export function xpFor(summary: Omit<WorkoutSummary, 'xp' | 'score'>): number {
  const { correct, records, accuracy, config } = summary;
  const multiplier = DIFFICULTY_MULTIPLIER[config.difficulty];

  const accuracyBonus = Math.round((accuracy / 100) * ACCURACY_BONUS_CAP);

  const answered = records.filter((r) => r.ms > 0);
  const average = answered.length
    ? answered.reduce((total, r) => total + r.ms, 0) / answered.length
    : 0;
  const speedBonus = average
    ? Math.round(Math.min(1, 4000 / average) * SPEED_BONUS_CAP)
    : 0;

  const perfectBonus = accuracy >= 100 && records.length >= 5 ? PERFECT_BONUS : 0;

  const raw =
    correct * BASE_XP_PER_CORRECT * multiplier +
    accuracyBonus +
    speedBonus +
    perfectBonus;

  return Math.max(0, Math.round(raw));
}

/** XP required to advance *from* `level` to `level + 1`. */
export function xpToNextLevel(level: number): number {
  return 120 + (level - 1) * 60;
}

export function totalXpForLevel(level: number): number {
  let total = 0;
  for (let l = 1; l < level; l++) total += xpToNextLevel(l);
  return total;
}

export interface LevelInfo {
  level: number;
  into: number;
  needed: number;
  percent: number;
}

export function levelFromXp(xp: number): LevelInfo {
  let level = 1;
  let remaining = Math.max(0, xp);
  while (remaining >= xpToNextLevel(level) && level < 999) {
    remaining -= xpToNextLevel(level);
    level++;
  }
  const needed = xpToNextLevel(level);
  return {
    level,
    into: remaining,
    needed,
    percent: needed > 0 ? Math.min(100, Math.round((remaining / needed) * 100)) : 0,
  };
}

/** Difficulty of the fastest average response that still counts as "speed". */
export function isSpeedMasterSession(count: number, avgMs: number): boolean {
  return count >= 10 && avgMs > 0 && avgMs <= 3000;
}

export function isPerfectSession(count: number, accuracy: number): boolean {
  return count >= 10 && accuracy >= 100;
}

export const MODE_WEIGHT: Record<ModeId, number> = {
  addition: 1, subtraction: 1, multiplication: 1.1, division: 1.2, mixed: 1.2,
  squares: 1.3, square_roots: 1.4, cubes: 1.3, cube_roots: 1.5, exponents: 1.4,
  percentages: 1.3, fractions: 1.5, decimals: 1.3, missing: 1.4, compare: 1.1,
  operator: 1.4, tables: 1.2, tables_reverse: 1.3, tables_random: 1.3,
  memory_sequence: 1.6, memory_running: 1.7, memory_recall: 1.6, challenge: 1.8,
  accuracy_challenge: 1.9, no_mistake: 2.0,
};
