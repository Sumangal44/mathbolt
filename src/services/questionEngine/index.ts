import type { Difficulty, ModeId, Question, WorkoutConfig } from '../../features/types.js';
import { getMode } from '../../features/modes.js';
import { mulberry32, hashString, type Rng } from '../../utils/rng.js';
import {
  additionQuestion,
  subtractionQuestion,
  multiplicationQuestion,
  divisionQuestion,
  mixedQuestion,
  missingNumberQuestion,
  compareQuestion,
  operatorQuestion,
  decimalQuestion,
  type GenCtx,
} from '../../features/arithmetic/generators.js';
import {
  squareQuestion,
  squareRootQuestion,
  cubeQuestion,
  cubeRootQuestion,
  exponentQuestion,
  percentageQuestion,
  fractionQuestion,
} from '../../features/advanced/generators.js';
import {
  tablesQuestion,
  tablesReverseQuestion,
  tablesRandomQuestion,
} from '../../features/multiplication/tables.js';
import {
  memorySequenceQuestion,
  memoryRunningQuestion,
  memoryRecallQuestion,
} from '../../features/memory/generators.js';

const CHALLENGE_POOL: readonly ModeId[] = [
  'addition', 'addition', 'subtraction', 'subtraction',
  'multiplication', 'multiplication', 'division',
  'squares', 'square_roots', 'cubes', 'percentages',
  'decimals', 'missing', 'exponents', 'fractions',
];

const ACCURACY_POOL: readonly ModeId[] = [
  'multiplication', 'division', 'squares', 'square_roots',
  'cubes', 'cube_roots', 'percentages', 'fractions', 'decimals', 'missing', 'tables_random',
];

const NO_MISTAKE_POOL: readonly ModeId[] = [
  'addition', 'subtraction', 'multiplication', 'division',
  'squares', 'cubes', 'percentages', 'fractions', 'missing', 'tables_random',
];

/** Factory for a single question of any mode. */
export function createQuestion(mode: ModeId, difficulty: Difficulty, rng: Rng, table?: number): Question {
  const ctx: GenCtx = { rng, difficulty };
  switch (mode) {
    case 'addition': return additionQuestion(ctx);
    case 'subtraction': return subtractionQuestion(ctx);
    case 'multiplication': return multiplicationQuestion(ctx);
    case 'division': return divisionQuestion(ctx);
    case 'mixed': return mixedQuestion(ctx);
    case 'squares': return squareQuestion(ctx);
    case 'square_roots': return squareRootQuestion(ctx);
    case 'cubes': return cubeQuestion(ctx);
    case 'cube_roots': return cubeRootQuestion(ctx);
    case 'exponents': return exponentQuestion(ctx);
    case 'percentages': return percentageQuestion(ctx);
    case 'fractions': return fractionQuestion(ctx);
    case 'decimals': return decimalQuestion(ctx);
    case 'missing': return missingNumberQuestion(ctx);
    case 'compare': return compareQuestion(ctx);
    case 'operator': return operatorQuestion(ctx);
    case 'tables': return tablesQuestion(ctx, table);
    case 'tables_reverse': return tablesReverseQuestion(ctx, table);
    case 'tables_random': return tablesRandomQuestion(ctx);
    case 'memory_sequence': return memorySequenceQuestion(ctx);
    case 'memory_running': return memoryRunningQuestion(ctx);
    case 'memory_recall': return memoryRecallQuestion(ctx);
    case 'challenge': {
      const picked = CHALLENGE_POOL[Math.floor(rng() * CHALLENGE_POOL.length)];
      const q = createQuestion(picked, difficulty, rng);
      return { ...q, category: 'challenge', key: `challenge|${q.prompt}` };
    }
    case 'accuracy_challenge': {
      const picked = ACCURACY_POOL[Math.floor(rng() * ACCURACY_POOL.length)];
      const q = createQuestion(picked, difficulty, rng);
      return { ...q, category: 'accuracy_challenge', key: `accuracy|${q.prompt}` };
    }
    case 'no_mistake': {
      const picked = NO_MISTAKE_POOL[Math.floor(rng() * NO_MISTAKE_POOL.length)];
      const q = createQuestion(picked, difficulty, rng);
      return { ...q, category: 'no_mistake', key: `nomistake|${q.prompt}` };
    }
    default: return additionQuestion(ctx);
  }
}

/**
 * Builds a complete, de-duplicated workout.
 *
 * Uniqueness is attempted up to `maxAttempts` per slot; modes with a small
 * answer space simply fall back to repeats rather than looping forever.
 */
export function createWorkout(
  mode: ModeId,
  difficulty: Difficulty,
  count: number,
  rng: Rng,
  table?: number,
): Question[] {
  const questions: Question[] = [];
  const seen = new Set<string>();
  const target = Math.max(1, Math.floor(count));
  const maxAttempts = target * 12;

  let attempts = 0;
  while (questions.length < target && attempts < maxAttempts) {
    attempts++;
    const question = createQuestion(mode, difficulty, rng, table);
    if (seen.has(question.key)) continue;
    seen.add(question.key);
    questions.push(question);
  }

  // Small answer spaces (compare/operator) can't fill a whole workout with
  // unique keys - top up with fresh, possibly repeated questions.
  while (questions.length < target) {
    questions.push(createQuestion(mode, difficulty, rng, table));
  }

  return questions;
}

/**
 * The daily challenge is generated from a date seed so the same device always
 * sees the same ten/twenty/fifty questions for that calendar day.
 */
export function dailyChallengeQuestions(dateKey: string, count: number, difficulty: Difficulty): Question[] {
  const seed = hashString(`aru-daily:${dateKey}:${count}:${difficulty}`);
  const rng = mulberry32(seed);
  return createWorkout('challenge', difficulty, count, rng);
}

/** Convenience used by tests and the config screen. */
export function defaultConfig(mode: ModeId): WorkoutConfig {
  return {
    mode,
    difficulty: 'medium',
    count: 10,
    timed: false,
    seconds: 120,
    keypad: 'phone',
    retryIncorrect: false,
    showAnswers: true,
  };
}

export function modeMetaOrThrow(mode: ModeId) {
  return getMode(mode);
}
