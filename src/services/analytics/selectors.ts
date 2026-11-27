import type { Profile, SessionRecord, Bucket } from '../storage/schema.js';
import { lastDays, daysBetween, todayKey } from '../../utils/date.js';

export interface DayPoint {
  date: string;
  /** 0 = Monday ... 6 = Sunday, for chart labels. */
  weekday: number;
  questions: number;
  correct: number;
  accuracy: number;
  xp: number;
}

const WEEKDAY_KEYS = ['chart.mon', 'chart.tue', 'chart.wed', 'chart.thu', 'chart.fri', 'chart.sat', 'chart.sun'] as const;

export function weekdayLabelKey(index: number): (typeof WEEKDAY_KEYS)[number] {
  return WEEKDAY_KEYS[((index % 7) + 7) % 7];
}

/** Fixed-width series (missing days are zero-filled) for line/bar charts. */
export function dailySeries(profile: Profile, days: number): DayPoint[] {
  const keys = lastDays(days);
  return keys.map((date) => {
    const record = profile.daily[date];
    const [y, m, d] = date.split('-').map(Number);
    const weekday = new Date(y, m - 1, d).getDay();
    const shifted = (weekday + 6) % 7; // Monday-first
    return {
      date,
      weekday: shifted,
      questions: record?.count ?? 0,
      correct: record?.correct ?? 0,
      accuracy: record?.accuracy ?? 0,
      xp: record?.score ?? 0,
    };
  });
}

export interface NamedBucket extends Bucket {
  key: string;
  accuracy: number;
}

function toNamedBuckets(map: Record<string, Bucket>): NamedBucket[] {
  return Object.entries(map)
    .map(([key, bucket]) => ({
      key,
      correct: bucket.correct,
      attempted: bucket.attempted,
      accuracy: bucket.attempted > 0 ? Math.round((bucket.correct / bucket.attempted) * 100) : 0,
    }))
    .sort((a, b) => b.attempted - a.attempted);
}

export function categoryAccuracy(profile: Profile): NamedBucket[] {
  return toNamedBuckets(profile.byCategory);
}

export function difficultyAccuracy(profile: Profile): NamedBucket[] {
  const order = ['easy', 'medium', 'hard', 'challenging', 'expert'];
  return toNamedBuckets(profile.byDifficulty).sort(
    (a, b) => order.indexOf(a.key) - order.indexOf(b.key),
  );
}

export interface TableStat {
  table: number;
  correct: number;
  attempted: number;
  accuracy: number;
}

export function tableMastery(profile: Profile): TableStat[] {
  return Object.entries(profile.tables)
    .map(([key, bucket]) => {
      const table = Number(key.replace(/^table:/, ''));
      return {
        table,
        correct: bucket.correct,
        attempted: bucket.attempted,
        accuracy: bucket.attempted > 0 ? Math.round((bucket.correct / bucket.attempted) * 100) : 0,
      };
    })
    .filter((s) => Number.isFinite(s.table) && s.attempted > 0)
    .sort((a, b) => a.table - b.table);
}

export function masteredTableCount(profile: Profile): number {
  return tableMastery(profile).filter((t) => t.attempted >= 10 && t.accuracy >= 90).length;
}

export function recentSessions(profile: Profile, limit = 8): SessionRecord[] {
  return profile.sessions.slice(0, limit);
}

export function accuracyOf(bucket: Bucket): number {
  return bucket.attempted > 0 ? Math.round((bucket.correct / bucket.attempted) * 100) : 0;
}

/** True when `day` is the calendar day after `previous`. */
export function isConsecutiveDay(previous: string, day: string): boolean {
  if (!previous) return false;
  return daysBetween(previous, day) === 1;
}

/** True when two day keys fall inside the same ISO week. */
export function sameWeek(a: string, b: string): boolean {
  if (!a || !b) return false;
  const parse = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  };
  const da = parse(a);
  const db = parse(b);
  const dayA = (da.getDay() + 6) % 7;
  const dayB = (db.getDay() + 6) % 7;
  da.setDate(da.getDate() - dayA);
  db.setDate(db.getDate() - dayB);
  return da.getTime() === db.getTime();
}

export function streakDaysThisWeek(profile: Profile): number {
  const today = todayKey();
  const thisWeek = lastDays(7).filter((d) => daysBetween(d, today) >= 0);
  return thisWeek.filter((d) => profile.streak.days.includes(d)).length;
}
