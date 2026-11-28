/** Shared domain types for the math engine, scoring and persistence. */

export type Difficulty = 'easy' | 'medium' | 'hard' | 'challenging' | 'expert';

export const DIFFICULTIES: readonly Difficulty[] = [
  'easy',
  'medium',
  'hard',
  'challenging',
  'expert',
];

export type ModeGroup = 'basic' | 'advanced' | 'tables' | 'memory' | 'mixed';

export type ModeId =
  // basic arithmetic
  | 'addition'
  | 'subtraction'
  | 'multiplication'
  | 'division'
  | 'mixed'
  // advanced
  | 'squares'
  | 'square_roots'
  | 'cubes'
  | 'cube_roots'
  | 'exponents'
  | 'percentages'
  | 'fractions'
  | 'decimals'
  | 'missing'
  | 'compare'
  | 'operator'
  // multiplication training
  | 'tables'
  | 'tables_reverse'
  | 'tables_random'
  // arithmetic memory
  | 'memory_sequence'
  | 'memory_running'
  | 'memory_recall'
  // mixed challenge
  | 'challenge'
  | 'accuracy_challenge'
  | 'no_mistake';

export type AnswerKind = 'integer' | 'decimal' | 'fraction' | 'choice';

export interface Question {
  /** Stable identity used to de-duplicate a set. */
  key: string;
  /** Human readable expression, e.g. `12 × 8`. */
  prompt: string;
  /** Canonical numeric answer (for scoring/analytics). */
  answer: number;
  /** Display form of the answer, e.g. `3/4`. Defaults to `String(answer)`. */
  answerLabel?: string;
  /** Extra guidance shown when the user reveals the answer. */
  explanation?: string;
  /** Which input styles are accepted for this question. */
  kind: AnswerKind;
  /** For `choice` questions: the selectable options in display order. */
  choices?: string[];
  /** For `choice` questions: index of the correct option. */
  choiceIndex?: number;
  /** Grouping key for analytics (usually the mode id). */
  category: string;
  difficulty: Difficulty;
  /**
   * Present for memory questions: the prompt is hidden until this memorise
   * card has been displayed for `seconds`.
   */
  memorize?: {
    /** Text shown while memorising, e.g. `4 8 15 16 23`. */
    display: string;
    /** Short caption above the text. */
    labelKey: string;
    seconds: number;
  };
}

export interface AnswerEvaluation {
  correct: boolean;
  /** The accepted display value, used when showing the right answer. */
  accepted: string;
}

export interface AnswerRecord {
  questionKey: string;
  prompt: string;
  given: string;
  expected: string;
  correct: boolean;
  /** Milliseconds spent on this question. */
  ms: number;
}

export type KeypadKind = 'phone' | 'calculator';
export type ThemePreference = 'light' | 'dark' | 'system';
export type LanguageCode = 'en' | 'hi' | 'bn';

export interface WorkoutConfig {
  mode: ModeId;
  difficulty: Difficulty;
  count: number;
  timed: boolean;
  /** Total seconds when `timed` is true. */
  seconds: number;
  keypad: KeypadKind;
  retryIncorrect: boolean;
  showAnswers: boolean;
  /** Optional restriction, e.g. a single multiplication table. */
  table?: number;
}

export interface WorkoutSummary {
  config: WorkoutConfig;
  records: AnswerRecord[];
  correct: number;
  incorrect: number;
  accuracy: number;
  totalMs: number;
  averageMs: number;
  fastestMs: number;
  fastestCorrectMs: number;
  questionsPerMinute: number;
  xp: number;
  score: number;
  startedAt: number;
  finishedAt: number;
  newAchievements: string[];
  personalBest: boolean;
  previousBestAccuracy: number;
  previousAttemptAccuracy?: number;
  previousAttemptAvgMs?: number;
  endedOnMistake?: boolean;
  challengeDate?: string;
  previousRankId?: string;
  newRankId?: string;
  rankedUp?: boolean;
}

export interface TableMastery {
  table: number;
  correct: number;
  attempted: number;
}
