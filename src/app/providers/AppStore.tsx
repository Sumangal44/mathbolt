import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useLynxGlobalEventListener,
  type ReactNode,
} from '@lynx-js/react';

import type {
  LanguageCode,
  ModeId,
  Question,
  WorkoutSummary,
} from '../../features/types.js';
import {
  DEFAULT_SETTINGS,
  MAX_DAILY,
  MAX_SESSIONS,
  emptyProfile,
  migrate,
  serializeProfile,
  serializeSettings,
  type Profile,
  type Settings,
  type SessionRecord,
} from '../../services/storage/schema.js';
import { storageGetAll, storageSet } from '../../services/storage/native.js';
import { createTranslator, type MessageKey } from '../../services/localization/index.js';
import { themes, type Theme } from '../../theme/tokens.js';
import { evaluateAchievements } from '../../services/scoring/achievements.js';
import { rankFromXp } from '../../services/scoring/ranks.js';
import { isConsecutiveDay } from '../../services/analytics/selectors.js';
import { todayKey } from '../../utils/date.js';
import { appendInput } from '../../features/evaluate.js';

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

export type TabId = 'home' | 'practice' | 'learn' | 'progress' | 'settings';

export type CheatSheetKind =
  | 'tables'
  | 'squares'
  | 'cubes'
  | 'square_roots'
  | 'cube_roots'
  | 'frac_to_pct'
  | 'pct_to_frac'
  | 'decimals'
  | 'powers'
  | 'mul_shortcuts'
  | 'roots';

export type Route =
  | { name: 'config'; mode: ModeId; table?: number }
  | { name: 'workout' }
  | { name: 'results' }
  | { name: 'lesson'; id: string }
  | { name: 'cheatsheet'; kind: CheatSheetKind; table?: number };

export interface WorkoutSession {
  config: WorkoutSummary['config'];
  challengeDate?: string;
  /** Pre-built questions (daily challenge / practice-incorrect reruns). */
  questions?: Question[];
}

export interface ResultsPayload {
  summary: WorkoutSummary;
  /** Incorrect questions offered back for targeted practice. */
  retryQuestions?: Question[];
}

export interface ToastState {
  id: number;
  message: string;
}

export interface AppContextValue {
  ready: boolean;
  settings: Settings;
  profile: Profile;
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  t: (key: MessageKey, params?: Record<string, string | number>) => string;

  /* navigation */
  tab: TabId;
  stack: Route[];
  session: WorkoutSession | null;
  results: ResultsPayload | null;
  setTab: (tab: TabId) => void;
  push: (route: Route) => void;
  pop: () => void;
  popToRoot: () => void;
  startWorkout: (session: WorkoutSession) => void;
  showResults: (payload: ResultsPayload) => void;

  /* data actions */
  updateSettings: (patch: Partial<Settings>) => void;
  recordWorkout: (summary: WorkoutSummary) => { unlocked: string[]; xpGained: number };
  completeLesson: (id: string) => void;
  resetStats: () => void;
  exportData: () => string;

  /**
   * Screens in front of the stack (e.g. an active workout) can intercept the
   * Android back button by returning true from the registered function.
   */
  setBackInterceptor: (fn: (() => boolean) | null) => void;

  /* feedback */
  playSound: (name: string) => void;
  haptic: (style: string) => void;
  tapFeedback: () => void;
  showToast: (message: string) => void;
  toast: ToastState | null;

  /* answer input shared by every workout-like screen */
  appendKey: (
    current: string,
    key: string,
    allowsDecimal: boolean,
    allowsNegative: boolean,
    allowsFraction?: boolean,
  ) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

const SETTINGS_KEY = 'settings.v1';
const PROFILE_KEY = 'profile.v1';

function readSystemTheme(): 'light' | 'dark' {
  try {
    const globalProps = (lynx as unknown as { __globalProps?: { appTheme?: string } })
      ?.__globalProps;
    const value = globalProps?.appTheme;
    if (value === 'dark' || value === 'light') return value;
  } catch {
    // Host did not provide global props.
  }
  return 'light';
}

function appendBucket(
  map: Record<string, { correct: number; attempted: number }>,
  key: string,
  correct: number,
  attempted: number,
) {
  const current = map[key] ?? { correct: 0, attempted: 0 };
  map[key] = {
    correct: current.correct + correct,
    attempted: current.attempted + attempted,
  };
}

/** Extracts the practised table number from a table-drill prompt. */
function tableFromPrompt(mode: ModeId, prompt: string): number | null {
  if (mode !== 'tables' && mode !== 'tables_reverse' && mode !== 'tables_random') return null;
  const tokens = prompt.split(' ');
  if (tokens.includes('?')) {
    const value = Number(tokens[0]);
    return Number.isFinite(value) ? value : null;
  }
  if (prompt.includes('÷')) {
    const value = Number(tokens[tokens.length - 1]);
    return Number.isFinite(value) ? value : null;
  }
  const value = Number(tokens[0]);
  return Number.isFinite(value) ? value : null;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [profile, setProfile] = useState<Profile>(() => emptyProfile());
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(() => readSystemTheme());

  const [tab, setTabState] = useState<TabId>('home');
  const [stack, setStack] = useState<Route[]>([]);
  const [session, setSession] = useState<WorkoutSession | null>(null);
  const [results, setResults] = useState<ResultsPayload | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastId = useRef(0);
  const profileRef = useRef<Profile>(profile);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  /* ---------------- persistence ---------------- */

  useEffect(() => {
    let cancelled = false;
    storageGetAll().then((raw) => {
      if (cancelled) return;
      const migrated = migrate({ settings: raw[SETTINGS_KEY], profile: raw[PROFILE_KEY] });
      setSettings(migrated.settings);
      setProfile(migrated.profile);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => storageSet(SETTINGS_KEY, serializeSettings(settings)), 120);
    return () => clearTimeout(timer);
  }, [settings, ready]);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => storageSet(PROFILE_KEY, serializeProfile(profile)), 350);
    return () => clearTimeout(timer);
  }, [profile, ready]);

  /* ---------------- theming ---------------- */

  useEffect(() => {
    try {
      const documentObj = (
        lynx as unknown as { onGlobalPropsChanged?: (cb: () => void) => void }
      ).onGlobalPropsChanged;
      if (typeof documentObj === 'function') {
        documentObj(() => setSystemTheme(readSystemTheme()));
      }
    } catch {
      // Optional host feature.
    }
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    settings.theme === 'system' ? systemTheme : settings.theme;
  const theme = themes[resolvedTheme];

  useEffect(() => {
    try {
      NativeModules.MathApp.setSystemUiTheme(resolvedTheme === 'dark');
    } catch {
      // Optional host feature.
    }
  }, [resolvedTheme]);

  const t = useMemo(
    () => createTranslator(settings.language as LanguageCode),
    [settings.language],
  );

  /* ---------------- feedback ---------------- */

  const playSound = useCallback((name: string) => {
    'background only';
    try {
      NativeModules.MathFeedback.playSound(name);
    } catch {
      // Sound is a nicety - never let it break a workout.
    }
  }, []);

  const haptic = useCallback((style: string) => {
    'background only';
    try {
      NativeModules.MathFeedback.haptic(style);
    } catch {
      // Ignore missing vibrator hardware.
    }
  }, []);

  const soundRef = useRef(true);
  const hapticsRef = useRef(true);
  soundRef.current = settings.sound;
  hapticsRef.current = settings.haptics;

  const tapFeedback = useCallback(() => {
    'background only';
    if (soundRef.current) playSound('tap');
    if (hapticsRef.current) haptic('light');
  }, [playSound, haptic]);

  const showToast = useCallback((message: string) => {
    'background only';
    toastId.current += 1;
    setToast({ id: toastId.current, message });
    setTimeout(() => {
      setToast((current) => (current && current.id === toastId.current ? null : current));
    }, 2000);
  }, []);

  /* ---------------- navigation ---------------- */

  const setTab = useCallback((next: TabId) => {
    'background only';
    setTabState(next);
    setStack([]);
  }, []);

  const push = useCallback((route: Route) => {
    'background only';
    setStack((current) => [...current, route]);
  }, []);

  const pop = useCallback(() => {
    'background only';
    setStack((current) => current.slice(0, -1));
  }, []);

  const popToRoot = useCallback(() => {
    'background only';
    setStack([]);
  }, []);

  const startWorkout = useCallback((next: WorkoutSession) => {
    'background only';
    setSession(next);
    setResults(null);
    setStack([{ name: 'workout' }]);
  }, []);

  const showResults = useCallback((payload: ResultsPayload) => {
    'background only';
    setResults(payload);
    setStack([{ name: 'results' }]);
  }, []);

  const backInterceptor = useRef<(() => boolean) | null>(null);

  const setBackInterceptor = useCallback((fn: (() => boolean) | null) => {
    'background only';
    backInterceptor.current = fn;
  }, []);

  const canGoBack = stack.length > 0 || tab !== 'home';

  useEffect(() => {
    try {
      NativeModules.MathApp.setBackHandlerEnabled(canGoBack);
    } catch {
      // Module unavailable (tests) - Android will use its default behaviour.
    }
  }, [canGoBack]);

  useLynxGlobalEventListener('android-back', () => {
    'background only';
    if (backInterceptor.current && backInterceptor.current()) return;
    if (stack.length > 0) {
      setStack((current) => current.slice(0, -1));
      return;
    }
    if (tab !== 'home') {
      setTabState('home');
    }
  });

  /* ---------------- data actions ---------------- */

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    'background only';
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const recordWorkout = useCallback(
    (summary: WorkoutSummary) => {
      'background only';
      const current = profileRef.current;
      const day = todayKey();

      const next: Profile = {
        ...current,
        achievements: { ...current.achievements },
        streak: { ...current.streak, days: [...current.streak.days] },
        daily: { ...current.daily },
        sessions: [...current.sessions],
        lessons: { ...current.lessons },
        tables: { ...current.tables },
        byCategory: { ...current.byCategory },
        byDifficulty: { ...current.byDifficulty },
      };

      next.totalSessions += 1;
      next.totalQuestions += summary.records.length;
      next.totalCorrect += summary.correct;
      next.totalMs += summary.totalMs;

      const fastest = summary.fastestCorrectMs > 0 ? summary.fastestCorrectMs : summary.fastestMs;
      if (fastest > 0 && (next.fastestMs === 0 || fastest < next.fastestMs)) {
        next.fastestMs = fastest;
      }

      const prevSameMode = current.sessions.find((s) => s.mode === summary.config.mode);
      if (prevSameMode) {
        summary.previousAttemptAccuracy = prevSameMode.accuracy;
        summary.previousAttemptAvgMs = prevSameMode.avgMs;
      }

      // A "personal best" only counts once a workout is long enough to be
      // meaningful (10+ questions), otherwise one lucky question would do it.
      const countsTowardBest = summary.records.length >= 10;
      const previousBest = current.bestAccuracy;
      const personalBest = countsTowardBest && summary.accuracy > previousBest;
      if (personalBest) next.bestAccuracy = summary.accuracy;
      summary.personalBest = personalBest;
      summary.previousBestAccuracy = previousBest;

      const session: SessionRecord = {
        id: `${summary.finishedAt}-${summary.config.mode}`,
        at: summary.finishedAt,
        day,
        mode: summary.config.mode,
        difficulty: summary.config.difficulty,
        count: summary.records.length,
        correct: summary.correct,
        incorrect: summary.incorrect,
        accuracy: summary.accuracy,
        totalMs: summary.totalMs,
        avgMs: summary.averageMs,
        fastestMs: summary.fastestMs,
        fastestCorrectMs: summary.fastestCorrectMs,
        qpm: summary.questionsPerMinute,
        xp: summary.xp,
        challenge: Boolean(summary.challengeDate),
      };
      next.sessions = [session, ...next.sessions].slice(0, MAX_SESSIONS);

      appendBucket(next.byCategory, summary.config.mode, summary.correct, summary.records.length);
      appendBucket(
        next.byDifficulty,
        summary.config.difficulty,
        summary.correct,
        summary.records.length,
      );

      const tableMode =
        summary.config.mode === 'tables' ||
        summary.config.mode === 'tables_reverse' ||
        summary.config.mode === 'tables_random';
      if (tableMode) {
        for (const record of summary.records) {
          const table = tableFromPrompt(summary.config.mode, record.prompt);
          if (table === null) continue;
          const key = `table:${table}`;
          const bucket = next.tables[key] ?? { correct: 0, attempted: 0 };
          next.tables[key] = {
            correct: bucket.correct + (record.correct ? 1 : 0),
            attempted: bucket.attempted + 1,
          };
        }
      }

      const existingDay = next.daily[day];
      const mergedCount = (existingDay?.count ?? 0) + summary.records.length;
      const mergedCorrect = (existingDay?.correct ?? 0) + summary.correct;
      next.daily[day] = {
        date: day,
        score: (existingDay?.score ?? 0) + summary.score,
        count: mergedCount,
        correct: mergedCorrect,
        accuracy: mergedCount > 0 ? Math.round((mergedCorrect / mergedCount) * 100) : 0,
        completedAt: summary.finishedAt,
      };
      const dailyKeys = Object.keys(next.daily).sort();
      if (dailyKeys.length > MAX_DAILY) {
        for (const stale of dailyKeys.slice(0, dailyKeys.length - MAX_DAILY)) {
          delete next.daily[stale];
        }
      }

      const streak = next.streak;
      let streakBonus = 0;
      if (streak.lastDay !== day) {
        streak.current = isConsecutiveDay(streak.lastDay, day) ? streak.current + 1 : 1;
        streak.lastDay = day;
        streakBonus = Math.min(100, streak.current * 10);
      }
      if (!streak.days.includes(day)) streak.days = [...streak.days, day].slice(-365);
      if (streak.current > streak.best) streak.best = streak.current;

      if (summary.challengeDate && next.lastChallengeDay !== summary.challengeDate) {
        const consecutive = isConsecutiveDay(next.lastChallengeDay, summary.challengeDate);
        next.challengeStreak = consecutive ? next.challengeStreak + 1 : 1;
        next.lastChallengeDay = summary.challengeDate;
      }

      const prevRank = rankFromXp(current.xp).rank;
      const evaluation = evaluateAchievements({ profile: next, session });
      for (const id of evaluation.newlyUnlocked) next.achievements[id] = Date.now();
      const totalXpGained = summary.xp + evaluation.bonusXp + streakBonus;
      next.xp += totalXpGained;
      const nextRank = rankFromXp(next.xp).rank;

      summary.previousRankId = prevRank.id;
      summary.newRankId = nextRank.id;
      summary.rankedUp = prevRank.id !== nextRank.id;

      setProfile(next);
      profileRef.current = next;

      return { unlocked: evaluation.newlyUnlocked, xpGained: totalXpGained };
    },
    [],
  );

  const completeLesson = useCallback((id: string) => {
    'background only';
    setProfile((current) => ({
      ...current,
      lessons: { ...current.lessons, [id]: Date.now() },
      xp: current.xp + 20,
    }));
  }, []);

  const resetStats = useCallback(() => {
    'background only';
    setProfile(emptyProfile());
    storageSet(PROFILE_KEY, serializeProfile(emptyProfile()));
  }, []);

  const exportData = useCallback(() => {
    'background only';
    const payload = JSON.stringify(
      { app: 'MathBolt', exportedAt: Date.now(), settings, profile },
      null,
      2,
    );
    try {
      NativeModules.MathApp.shareText(payload);
    } catch {
      // Share sheet unavailable.
    }
    return payload;
  }, [settings, profile]);

  const appendKey = useCallback(
    (
      current: string,
      key: string,
      allowsDecimal: boolean,
      allowsNegative: boolean,
      allowsFraction = false,
    ) => {
      'background only';
      return appendInput(current, key, allowsDecimal, allowsNegative, allowsFraction);
    },
    [],
  );

  const value: AppContextValue = {
    ready,
    settings,
    profile,
    theme,
    resolvedTheme,
    t,
    tab,
    stack,
    session,
    results,
    setTab,
    push,
    pop,
    popToRoot,
    startWorkout,
    showResults,
    updateSettings,
    recordWorkout,
    completeLesson,
    resetStats,
    exportData,
    setBackInterceptor,
    playSound,
    haptic,
    tapFeedback,
    showToast,
    toast,
    appendKey,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside <AppProvider>');
  return value;
}

export function useTheme(): Theme {
  return useApp().theme;
}

export function useT() {
  return useApp().t;
}
