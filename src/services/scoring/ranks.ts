import type { Profile } from '../storage/schema.js';
import { daysBetween, monthKey, todayKey } from '../../utils/date.js';

export type RankId =
  | 'iron'
  | 'copper'
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'platinum'
  | 'emerald'
  | 'ruby'
  | 'sapphire'
  | 'amethyst'
  | 'diamond'
  | 'master'
  | 'grandmaster'
  | 'legend'
  | 'mythic';

export interface RankDef {
  tier: number;
  tierLabel: string;
  id: RankId;
  minXp: number;
  maxXp: number | null;
  color: string;
  accent: string;
}

/** 15-tier Competitive Rank Ladder (Lowest -> Highest). */
export const RANKS: readonly RankDef[] = [
  { tier: 1, tierLabel: '01', id: 'iron', minXp: 0, maxXp: 499, color: '#64748B', accent: '#CBD5E1' },
  { tier: 2, tierLabel: '02', id: 'copper', minXp: 500, maxXp: 999, color: '#B45309', accent: '#FDBA74' },
  { tier: 3, tierLabel: '03', id: 'bronze', minXp: 1000, maxXp: 1999, color: '#A16207', accent: '#FCD34D' },
  { tier: 4, tierLabel: '04', id: 'silver', minXp: 2000, maxXp: 3499, color: '#475569', accent: '#E2E8F0' },
  { tier: 5, tierLabel: '05', id: 'gold', minXp: 3500, maxXp: 5499, color: '#D97706', accent: '#FDE047' },
  { tier: 6, tierLabel: '06', id: 'platinum', minXp: 5500, maxXp: 7999, color: '#0891B2', accent: '#A5F3FC' },
  { tier: 7, tierLabel: '07', id: 'emerald', minXp: 8000, maxXp: 10999, color: '#059669', accent: '#6EE7B7' },
  { tier: 8, tierLabel: '08', id: 'ruby', minXp: 11000, maxXp: 14499, color: '#DC2626', accent: '#FCA5A5' },
  { tier: 9, tierLabel: '09', id: 'sapphire', minXp: 14500, maxXp: 18499, color: '#2563EB', accent: '#93C5FD' },
  { tier: 10, tierLabel: '10', id: 'amethyst', minXp: 18500, maxXp: 22999, color: '#7C3AED', accent: '#DDD6FE' },
  { tier: 11, tierLabel: '11', id: 'diamond', minXp: 23000, maxXp: 29999, color: '#0284C7', accent: '#BAE6FD' },
  { tier: 12, tierLabel: '12', id: 'master', minXp: 30000, maxXp: 39999, color: '#6D28D9', accent: '#FACC15' },
  { tier: 13, tierLabel: '13', id: 'grandmaster', minXp: 40000, maxXp: 54999, color: '#B91C1C', accent: '#FDE047' },
  { tier: 14, tierLabel: '14', id: 'legend', minXp: 55000, maxXp: 74999, color: '#EA580C', accent: '#FEF08A' },
  { tier: 15, tierLabel: '15', id: 'mythic', minXp: 75000, maxXp: null, color: '#E11D48', accent: '#FDE047' },
];

export interface RankProgress {
  rank: RankDef;
  nextRank: RankDef | null;
  xp: number;
  into: number;
  needed: number;
  toNext: number;
  percent: number;
}

export function getRankById(id: RankId): RankDef {
  return RANKS.find((r) => r.id === id) ?? RANKS[0];
}

/** Resolves the current Competitive Rank and progress toward the next tier. */
export function rankFromXp(rawXp: number): RankProgress {
  const xp = Math.max(0, Math.floor(rawXp));
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) idx = i;
  }
  const rank = RANKS[idx];
  const nextRank = idx + 1 < RANKS.length ? RANKS[idx + 1] : null;
  if (!nextRank) {
    return {
      rank,
      nextRank: null,
      xp,
      into: xp - rank.minXp,
      needed: 1,
      toNext: 0,
      percent: 100,
    };
  }
  const into = xp - rank.minXp;
  const needed = nextRank.minXp - rank.minXp;
  const toNext = Math.max(0, nextRank.minXp - xp);
  const percent = needed > 0 ? Math.min(100, Math.round((into / needed) * 100)) : 100;
  return { rank, nextRank, xp, into, needed, toNext, percent };
}

export function formatRankRange(rank: RankDef): string {
  const min = rank.minXp.toLocaleString('en-US');
  if (rank.maxXp === null) return `${min}+ XP`;
  return `${min}–${rank.maxXp.toLocaleString('en-US')} XP`;
}

/** Calculates XP earned over the last 7 days and current calendar month from recorded sessions. */
export function weeklyAndSeasonalXp(profile: Profile): {
  weeklyXp: number;
  seasonalXp: number;
  seasonLabel: string;
  seasonTarget: number;
  seasonPercent: number;
} {
  const today = todayKey();
  const season = monthKey(new Date());
  let weeklyXp = 0;
  let seasonalXp = 0;

  for (const s of profile.sessions) {
    if (daysBetween(s.day, today) <= 6) {
      weeklyXp += s.xp;
    }
    if (s.day.startsWith(season)) {
      seasonalXp += s.xp;
    }
  }

  const seasonTarget = seasonalXp >= 5000 ? 10000 : seasonalXp >= 2000 ? 5000 : 2000;
  const seasonPercent = Math.min(100, Math.round((seasonalXp / seasonTarget) * 100));
  return { weeklyXp, seasonalXp, seasonLabel: season, seasonTarget, seasonPercent };
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  isUser: boolean;
  weeklyXp: number;
  rankId: RankId;
  position: number;
}

const LEAGUE_RIVALS: ReadonlyArray<{ id: string; name: string; factor: number; offset: number }> = [
  { id: 'bot-nova', name: 'NovaCalc', factor: 1.35, offset: 420 },
  { id: 'bot-volt', name: 'VoltMind', factor: 1.12, offset: 240 },
  { id: 'bot-apex', name: 'ApexBot', factor: 0.92, offset: 140 },
  { id: 'bot-spark', name: 'PiSpark', factor: 0.72, offset: 75 },
  { id: 'bot-pulse', name: 'QuickPulse', factor: 0.45, offset: 25 },
];

/** Builds an offline Weekly League leaderboard around the user's current weekly XP and tier. */
export function weeklyLeaderboard(profile: Profile, userName: string): LeaderboardEntry[] {
  const { weeklyXp } = weeklyAndSeasonalXp(profile);
  const userRank = rankFromXp(profile.xp).rank;

  const entries: Array<Omit<LeaderboardEntry, 'position'>> = [
    {
      id: 'you',
      name: userName,
      isUser: true,
      weeklyXp,
      rankId: userRank.id,
    },
    ...LEAGUE_RIVALS.map((rival, idx) => {
      const rivalWeekly = Math.round(weeklyXp * rival.factor + rival.offset);
      const tierOffset = idx <= 1 ? 1 : idx >= 4 ? -1 : 0;
      const tierIdx = Math.max(0, Math.min(RANKS.length - 1, userRank.tier - 1 + tierOffset));
      return {
        id: rival.id,
        name: rival.name,
        isUser: false,
        weeklyXp: rivalWeekly,
        rankId: RANKS[tierIdx].id,
      };
    }),
  ];

  entries.sort((a, b) => {
    if (b.weeklyXp !== a.weeklyXp) return b.weeklyXp - a.weeklyXp;
    return a.isUser ? -1 : 1;
  });

  return entries.map((entry, index) => ({
    ...entry,
    position: index + 1,
  }));
}
