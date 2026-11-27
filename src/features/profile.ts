import type { Difficulty } from './types.js';

/**
 * Difficulty actually changes the numbers that get generated - ranges, term
 * counts, decimal places and how "nasty" the question is allowed to be.
 */
export interface DifficultyProfile {
  /** Two-digit style operands: addition, subtraction. */
  add: { a: [number, number]; b: [number, number] };
  /** Multiplication operands. */
  mul: { a: [number, number]; b: [number, number] };
  /** Division: divisor and quotient (the dividend is derived). */
  div: { divisor: [number, number]; quotient: [number, number] };
  /** Base used for squares / cubes / roots. */
  base: [number, number];
  /** Exponent for power questions. */
  exponent: [number, number];
  /** Percentage questions. */
  percent: { pct: [number, number]; whole: [number, number] };
  /** Decimal places used by decimal / percentage questions. */
  decimals: number;
  /** How many terms memory questions contain. */
  memoryTerms: number;
  /** Digits in a recall number. */
  memoryDigits: number;
  /** Seconds a memory prompt stays on screen. */
  memorySeconds: number;
  /** Probability that a subtraction crosses into negative results. */
  negativeChance: number;
}

const PROFILES: Record<Difficulty, DifficultyProfile> = {
  easy: {
    add: { a: [2, 9], b: [2, 9] },
    mul: { a: [2, 9], b: [2, 9] },
    div: { divisor: [2, 9], quotient: [2, 9] },
    base: [2, 12],
    exponent: [2, 3],
    percent: { pct: [10, 50], whole: [10, 100] },
    decimals: 1,
    memoryTerms: 3,
    memoryDigits: 3,
    memorySeconds: 4,
    negativeChance: 0,
  },
  medium: {
    add: { a: [11, 99], b: [3, 39] },
    mul: { a: [3, 19], b: [3, 12] },
    div: { divisor: [2, 12], quotient: [2, 19] },
    base: [4, 25],
    exponent: [2, 3],
    percent: { pct: [5, 80], whole: [20, 400] },
    decimals: 1,
    memoryTerms: 4,
    memoryDigits: 4,
    memorySeconds: 5,
    negativeChance: 0,
  },
  hard: {
    add: { a: [101, 999], b: [21, 199] },
    mul: { a: [6, 39], b: [4, 25] },
    div: { divisor: [3, 25], quotient: [3, 39] },
    base: [6, 45],
    exponent: [2, 3],
    percent: { pct: [2, 100], whole: [50, 2000] },
    decimals: 2,
    memoryTerms: 5,
    memoryDigits: 5,
    memorySeconds: 6,
    negativeChance: 0.25,
  },
  challenging: {
    add: { a: [501, 4999], b: [101, 999] },
    mul: { a: [11, 79], b: [6, 49] },
    div: { divisor: [4, 49], quotient: [4, 79] },
    base: [8, 70],
    exponent: [2, 4],
    percent: { pct: [1, 150], whole: [100, 20000] },
    decimals: 2,
    memoryTerms: 6,
    memoryDigits: 6,
    memorySeconds: 7,
    negativeChance: 0.4,
  },
  expert: {
    add: { a: [1001, 99999], b: [501, 9999] },
    mul: { a: [21, 199], b: [11, 99] },
    div: { divisor: [6, 99], quotient: [6, 149] },
    base: [11, 150],
    exponent: [2, 5],
    percent: { pct: [1, 250], whole: [500, 500000] },
    decimals: 3,
    memoryTerms: 7,
    memoryDigits: 7,
    memorySeconds: 8,
    negativeChance: 0.5,
  },
};

export function profileFor(difficulty: Difficulty): DifficultyProfile {
  return PROFILES[difficulty];
}
