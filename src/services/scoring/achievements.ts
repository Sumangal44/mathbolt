import type { Profile, SessionRecord } from '../storage/schema.js';

export interface AchievementDef {
  id: string;
  /** XP awarded the first time it unlocks. */
  xp: number;
  /** Returns true when the achievement should be unlocked. */
  test: (ctx: AchievementContext) => boolean;
}

export interface AchievementContext {
  profile: Profile;
  /** The session that just finished, if any. */
  session?: SessionRecord;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  { id: 'first_workout', xp: 25, test: (c) => c.profile.totalSessions >= 1 },
  { id: 'streak_3', xp: 40, test: (c) => c.profile.streak.current >= 3 },
  { id: 'streak_7', xp: 75, test: (c) => c.profile.streak.current >= 7 },
  { id: 'streak_30', xp: 250, test: (c) => c.profile.streak.current >= 30 },
  { id: 'questions_100', xp: 50, test: (c) => c.profile.totalQuestions >= 100 },
  { id: 'questions_500', xp: 100, test: (c) => c.profile.totalQuestions >= 500 },
  { id: 'questions_1000', xp: 150, test: (c) => c.profile.totalQuestions >= 1000 },
  { id: 'questions_5000', xp: 400, test: (c) => c.profile.totalQuestions >= 5000 },
  {
    id: 'perfect_accuracy',
    xp: 75,
    test: (c) =>
      c.session !== undefined &&
      c.session.count >= 10 &&
      c.session.accuracy >= 100,
  },
  {
    id: 'speed_master',
    xp: 100,
    test: (c) =>
      c.session !== undefined &&
      c.session.count >= 10 &&
      c.session.avgMs > 0 &&
      c.session.avgMs <= 3000,
  },
  {
    id: 'tables_master',
    xp: 150,
    test: (c) => {
      let mastered = 0;
      for (const bucket of Object.values(c.profile.tables)) {
        if (bucket.attempted >= 10 && bucket.correct / bucket.attempted >= 0.9) mastered++;
      }
      return mastered >= 10;
    },
  },
  {
    id: 'mental_expert',
    xp: 200,
    test: (c) => {
      const bucket = c.profile.byDifficulty.expert;
      return !!bucket && bucket.attempted >= 20 && bucket.correct / bucket.attempted >= 0.9;
    },
  },
  { id: 'daily_challenger', xp: 60, test: (c) => c.profile.challengeStreak >= 1 },
  { id: 'challenge_streak', xp: 175, test: (c) => c.profile.challengeStreak >= 7 },
  {
    id: 'lessons_5',
    xp: 80,
    test: (c) => Object.values(c.profile.lessons).filter(Boolean).length >= 5,
  },
  {
    id: 'lessons_all',
    xp: 200,
    test: (c) => Object.values(c.profile.lessons).filter(Boolean).length >= 10,
  },
];

export const ACHIEVEMENT_IDS = ACHIEVEMENTS.map((a) => a.id);

export interface UnlockResult {
  newlyUnlocked: string[];
  bonusXp: number;
}

/** Returns the achievements that `context` unlocks which were not owned yet. */
export function evaluateAchievements(context: AchievementContext): UnlockResult {
  const newlyUnlocked: string[] = [];
  let bonusXp = 0;

  for (const achievement of ACHIEVEMENTS) {
    if (context.profile.achievements[achievement.id]) continue;
    if (!achievement.test(context)) continue;
    newlyUnlocked.push(achievement.id);
    bonusXp += achievement.xp;
  }

  return { newlyUnlocked, bonusXp };
}
