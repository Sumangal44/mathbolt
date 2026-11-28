import { describe, expect, test } from '@rstest/core';

import { mulberry32, hashString, randomInt, shuffle } from '../utils/rng';
import {
  gcd,
  roundTo,
  isPerfectSquare,
  isPerfectCube,
  percentOf,
  safePow,
  perfectRoot,
} from '../utils/math';
import {
  appendInput,
  evaluateAnswer,
  parseFractionInput,
  parseNumericInput,
  shouldAutoSubmit,
} from '../features/evaluate';
import { createQuestion, createWorkout, dailyChallengeQuestions } from '../services/questionEngine';
import { DIFFICULTIES, type Difficulty, type ModeId } from '../features/types';
import { MODES } from '../features/modes';
import { lastDays, weekKey, monthKey, daysBetween } from '../utils/date';
import { LESSONS } from '../app/data/lessons';
import { chunkRows, getViewport } from '../utils/viewport';
import {
  TABLE_MULTIPLIER_LIMITS,
  TABLE_RANGES,
  rangeIndexForTable,
  tableEntries,
  tablesInRange,
} from '../features/multiplication/tables';
import { ACHIEVEMENTS } from '../services/scoring/achievements';
import { BADGE_PALETTES } from '../components/AchievementBadge';
import { RANKS, formatRankRange, rankFromXp, weeklyAndSeasonalXp } from '../services/scoring/ranks';
import { emptyProfile } from '../services/storage/schema';

const ALL_MODES: ModeId[] = MODES.map((m) => m.id);

function ctx(seed: number, difficulty: Difficulty = 'medium') {
  return { rng: mulberry32(seed), difficulty };
}

describe('rng', () => {
  test('is deterministic for a given seed', () => {
    const a = mulberry32(12345);
    const b = mulberry32(12345);
    const first = Array.from({ length: 20 }, () => a());
    const second = Array.from({ length: 20 }, () => b());
    expect(first).toEqual(second);
  });

  test('produces different streams for different seeds', () => {
    const a = mulberry32(1);
    const b = mulberry32(2);
    expect(Array.from({ length: 10 }, () => a())).not.toEqual(
      Array.from({ length: 10 }, () => b()),
    );
  });

  test('randomInt stays inside the inclusive bounds', () => {
    const rng = mulberry32(7);
    for (let i = 0; i < 500; i++) {
      const value = randomInt(rng, 5, 9);
      expect(value).toBeGreaterThanOrEqual(5);
      expect(value).toBeLessThanOrEqual(9);
    }
  });

  test('randomInt handles an inverted range without looping', () => {
    expect(randomInt(mulberry32(1), 10, 1)).toBe(10);
  });

  test('shuffle keeps every element', () => {
    const input = [1, 2, 3, 4, 5, 6];
    const output = shuffle(mulberry32(99), input);
    expect(output.slice().sort()).toEqual(input);
    expect(output).not.toBe(input);
  });

  test('hashString is stable', () => {
    expect(hashString('2026-11-26')).toBe(hashString('2026-11-26'));
    expect(hashString('2026-11-26')).not.toBe(hashString('2026-11-27'));
  });
});

describe('math utilities', () => {
  test('gcd', () => {
    expect(gcd(12, 18)).toBe(6);
    expect(gcd(7, 13)).toBe(1);
    expect(gcd(0, 5)).toBe(5);
    expect(gcd(-12, 18)).toBe(6);
  });

  test('roundTo avoids float noise', () => {
    expect(roundTo(1.005, 2)).toBe(1.01);
    expect(roundTo(0.1 + 0.2, 2)).toBe(0.3);
    expect(roundTo(2 / 3, 2)).toBe(0.67);
  });

  test('perfect roots', () => {
    expect(isPerfectSquare(144)).toBe(true);
    expect(isPerfectSquare(145)).toBe(false);
    expect(isPerfectCube(27)).toBe(true);
    expect(isPerfectCube(26)).toBe(false);
    expect(perfectRoot(64, 3)).toBe(4);
    expect(perfectRoot(-4, 2)).toBeNull();
  });

  test('percentOf', () => {
    expect(percentOf(15, 240)).toBe(36);
    expect(percentOf(12.5, 200)).toBe(25);
    expect(percentOf(0, 999)).toBe(0);
  });

  test('safePow refuses non-finite results', () => {
    expect(safePow(2, 10)).toBe(1024);
    expect(safePow(0, -1)).toBeNull();
    expect(safePow(10, 40)).not.toBeNull();
  });
});

describe('input parsing', () => {
  test('accepts integers and decimals only', () => {
    expect(parseNumericInput('42')).toBe(42);
    expect(parseNumericInput('-7')).toBe(-7);
    expect(parseNumericInput('0.5')).toBe(0.5);
    expect(parseNumericInput('1.2.3')).toBeNull();
    expect(parseNumericInput('')).toBeNull();
    expect(parseNumericInput('-')).toBeNull();
    expect(parseNumericInput('--3')).toBeNull();
    expect(parseNumericInput('3/4')).toBeNull();
  });

  test('parses fractions in every accepted shape', () => {
    expect(parseFractionInput('3/4')).toBe(0.75);
    expect(parseFractionInput(' 3 / 4 ')).toBe(0.75);
    expect(parseFractionInput('1 1/2')).toBe(1.5);
    expect(parseFractionInput('-1 1/2')).toBe(-1.5);
    expect(parseFractionInput('0.75')).toBe(0.75);
    expect(parseFractionInput('4/0')).toBeNull();
  });

  test('keypad input guards', () => {
    expect(appendInput('', '5', false, false)).toBe('5');
    expect(appendInput('1', '2', false, false)).toBe('12');
    expect(appendInput('', '.', false, false)).toBe('');
    expect(appendInput('', '.', true, false)).toBe('0.');
    expect(appendInput('', '-', false, false)).toBe('');
    expect(appendInput('8', '-', false, true)).toBe('-8');
    expect(appendInput('-8', '-', false, true)).toBe('8');
    expect(appendInput('8', 'sign', false, true)).toBe('-8');
    expect(appendInput('-8', 'sign', false, true)).toBe('8');
    expect(appendInput('3', '/', false, false, false)).toBe('3');
    expect(appendInput('', '/', false, false, true)).toBe('');
    expect(appendInput('3', '/', false, false, true)).toBe('3/');
    expect(appendInput('3/4', '/', false, false, true)).toBe('3/4');
    expect(appendInput('0', '5', false, false)).toBe('5');
    expect(appendInput('1.5', '9', true, false)).toBe('1.59');
    expect(appendInput('12', 'back', false, false)).toBe('1');
    expect(appendInput('12', 'clear', false, false)).toBe('');
  });
});

describe('answer evaluation', () => {
  test('integer answers', () => {
    const q = createQuestion('multiplication', 'medium', mulberry32(3));
    const result = evaluateAnswer(q, String(q.answer));
    expect(result.correct).toBe(true);
    expect(evaluateAnswer(q, String(q.answer + 1)).correct).toBe(false);
  });

  test('fraction answers accept both fraction and decimal typing', () => {
    const q = createQuestion('fractions', 'easy', mulberry32(11));
    expect(q.kind).toBe('fraction');
    const label = q.answerLabel ?? String(q.answer);
    expect(evaluateAnswer(q, label).correct).toBe(true);
    expect(evaluateAnswer(q, String(q.answer)).correct).toBe(true);
  });

  test('choice answers accept index or text', () => {
    const q = createQuestion('operator', 'easy', mulberry32(5));
    expect(q.kind).toBe('choice');
    expect(evaluateAnswer(q, String(q.choiceIndex)).correct).toBe(true);
    expect(evaluateAnswer(q, q.choices![q.choiceIndex!]).correct).toBe(true);
    const wrong = (q.choiceIndex! + 1) % q.choices!.length;
    expect(evaluateAnswer(q, String(wrong)).correct).toBe(false);
  });

  test('invalid input is never marked correct', () => {
    const q = createQuestion('addition', 'easy', mulberry32(2));
    expect(evaluateAnswer(q, '').correct).toBe(false);
    expect(evaluateAnswer(q, 'abc').correct).toBe(false);
    expect(evaluateAnswer(q, '..').correct).toBe(false);
  });
});

describe('generators', () => {
  test('every mode produces a valid question for every difficulty', () => {
    for (const mode of ALL_MODES) {
      for (const difficulty of DIFFICULTIES) {
        const question = createQuestion(mode, difficulty, mulberry32(hashString(mode + difficulty)));
        expect(question.prompt.length).toBeGreaterThan(0);
        expect(Number.isFinite(question.answer)).toBe(true);
        expect(question.category.length).toBeGreaterThan(0);
        expect(question.difficulty).toBe(difficulty);
      }
    }
  });

  test('division never divides by zero and is always exact', () => {
    for (const difficulty of DIFFICULTIES) {
      for (let seed = 0; seed < 300; seed++) {
        const q = createQuestion('division', difficulty, mulberry32(seed));
        const [dividend, divisor] = q.prompt.split(' ÷ ').map(Number);
        expect(divisor).not.toBe(0);
        expect(dividend / divisor).toBeCloseTo(q.answer, 9);
      }
    }
  });

  test('squares, cubes and roots are internally consistent', () => {
    for (let seed = 0; seed < 200; seed++) {
      const sq = createQuestion('squares', 'hard', mulberry32(seed));
      const base = Math.sqrt(sq.answer);
      expect(Number.isInteger(base)).toBe(true);
      expect(base * base).toBe(sq.answer);

      const root = createQuestion('square_roots', 'hard', mulberry32(seed));
      expect(root.answer * root.answer).toBe(Number(root.prompt.replace('√', '')));

      const cube = createQuestion('cubes', 'hard', mulberry32(seed));
      expect(Math.round(Math.cbrt(cube.answer)) ** 3).toBe(cube.answer);
    }
  });

  test('percentage answers match the stated question', () => {
    for (let seed = 0; seed < 300; seed++) {
      const q = createQuestion('percentages', 'hard', mulberry32(seed));
      const match = /^(\d+(?:\.\d+)?)% of (\d+)$/.exec(q.prompt);
      if (match) {
        const pct = Number(match[1]);
        const whole = Number(match[2]);
        expect(q.answer).toBeCloseTo((pct * whole) / 100, 4);
      }
    }
  });

  test('difficulty changes the size of generated numbers', () => {
    const sumOf = (difficulty: Difficulty) => {
      let total = 0;
      for (let seed = 0; seed < 200; seed++) {
        const q = createQuestion('addition', difficulty, mulberry32(seed));
        const [a, b] = q.prompt.split(' + ').map(Number);
        total += a + b;
      }
      return total;
    };
    expect(sumOf('expert')).toBeGreaterThan(sumOf('hard') * 5);
    expect(sumOf('hard')).toBeGreaterThan(sumOf('easy') * 5);
  });

  test('tables stay within 1..50', () => {
    let sawAbove30 = false;
    for (let seed = 0; seed < 400; seed++) {
      const q = createQuestion('tables_random', 'medium', mulberry32(seed));
      const [left, right] = q.prompt.split(' × ').map(Number);
      expect(left).toBeGreaterThanOrEqual(1);
      expect(left).toBeLessThanOrEqual(50);
      if (left > 30) sawAbove30 = true;
      expect(left * right).toBe(q.answer);
    }
    expect(sawAbove30).toBe(true);
  });

  test('memory questions always carry a memorise card', () => {
    const modes: ModeId[] = ['memory_sequence', 'memory_running', 'memory_recall'];
    for (const mode of modes) {
      for (const difficulty of DIFFICULTIES) {
        const q = createQuestion(mode, difficulty, mulberry32(hashString(mode + difficulty)));
        expect(q.memorize).toBeDefined();
        expect(q.memorize!.seconds).toBeGreaterThan(0);
        expect(q.memorize!.display.length).toBeGreaterThan(0);
      }
    }
  });

  test('memory running total equals the displayed expression', () => {
    for (let seed = 0; seed < 200; seed++) {
      const q = createQuestion('memory_running', 'medium', mulberry32(seed));
      const tokens = q.memorize!.display.split(' ');
      let total = Number(tokens[0]);
      for (let i = 1; i < tokens.length; i += 2) {
        const op = tokens[i];
        const value = Number(tokens[i + 1]);
        total = op === '+' ? total + value : total - value;
      }
      expect(total).toBe(q.answer);
    }
  });
});

describe('workout assembly', () => {
  test('returns exactly the requested number of questions', () => {
    for (const count of [1, 10, 20, 40, 50]) {
      const workout = createWorkout('mixed', 'medium', count, mulberry32(count));
      expect(workout).toHaveLength(count);
    }
  });

  test('avoids duplicates where the answer space allows it', () => {
    const workout = createWorkout('addition', 'expert', 40, mulberry32(42));
    const keys = new Set(workout.map((q) => q.key));
    expect(keys.size).toBe(workout.length);
  });

  test('supports custom counts beyond the presets', () => {
    expect(createWorkout('addition', 'easy', 37, mulberry32(1))).toHaveLength(37);
  });
});

describe('daily challenge', () => {
  test('is identical for the same date and count', () => {
    const a = dailyChallengeQuestions('2026-11-26', 20, 'hard');
    const b = dailyChallengeQuestions('2026-11-26', 20, 'hard');
    expect(a.map((q) => q.key)).toEqual(b.map((q) => q.key));
    expect(a.map((q) => q.answer)).toEqual(b.map((q) => q.answer));
  });

  test('changes when the day changes', () => {
    const a = dailyChallengeQuestions('2026-11-26', 20, 'hard');
    const b = dailyChallengeQuestions('2026-11-27', 20, 'hard');
    expect(a.map((q) => q.key)).not.toEqual(b.map((q) => q.key));
  });

  test('changes when the question count changes', () => {
    const a = dailyChallengeQuestions('2026-11-26', 10, 'hard');
    const b = dailyChallengeQuestions('2026-11-26', 50, 'hard');
    expect(a).toHaveLength(10);
    expect(b).toHaveLength(50);
  });
});

describe('date helpers', () => {
  test('lastDays returns contiguous days ending today', () => {
    const days = lastDays(7);
    expect(days).toHaveLength(7);
    for (let i = 1; i < days.length; i++) {
      expect(daysBetween(days[i - 1], days[i])).toBe(1);
    }
  });

  test('week and month keys are stable shapes', () => {
    expect(weekKey(new Date('2026-11-26T12:00:00'))).toMatch(/^\d{4}-W\d{2}$/);
    expect(monthKey(new Date('2026-11-26T12:00:00'))).toBe('2026-11');
  });
});

describe('challenge and operator diversity', () => {
  test('challenge mode produces diverse question types beyond addition', () => {
    const prompts = Array.from({ length: 80 }, (_, i) =>
      createQuestion('challenge', 'medium', mulberry32(i + 1)).prompt,
    );
    const hasSquaresOrRoots = prompts.some((p) => p.includes('²') || p.includes('√') || p.includes('³'));
    const hasPercentOrFraction = prompts.some((p) => p.includes('%') || p.includes('/'));
    expect(hasSquaresOrRoots).toBe(true);
    expect(hasPercentOrFraction).toBe(true);
  });

  test('operator mode includes exact division questions', () => {
    const questions = Array.from({ length: 120 }, (_, i) =>
      createQuestion('operator', 'medium', mulberry32(i + 10)),
    );
    const hasDivision = questions.some((q) => q.answerLabel === '÷');
    expect(hasDivision).toBe(true);
  });

  test('percentage reverse questions yield exact clean answers', () => {
    for (let seed = 0; seed < 200; seed++) {
      const q = createQuestion('percentages', 'medium', mulberry32(seed));
      const m = /^\?% of (\d+) = (\d+(?:\.\d+)?)$/.exec(q.prompt);
      if (m) {
        const whole = Number(m[1]);
        const part = Number(m[2]);
        expect((q.answer * whole) / 100).toBeCloseTo(part, 6);
      }
    }
  });
});

describe('auto answer detection', () => {
  const intQuestion = {
    key: 'int-1',
    category: 'multiplication',
    difficulty: 'medium' as const,
    prompt: '12 × 8',
    answer: 96,
    kind: 'integer' as const,
  };

  const negQuestion = {
    key: 'neg-1',
    category: 'subtraction',
    difficulty: 'medium' as const,
    prompt: '5 - 17',
    answer: -12,
    kind: 'integer' as const,
  };

  const decQuestion = {
    key: 'dec-1',
    category: 'decimals',
    difficulty: 'medium' as const,
    prompt: '0.25 + 0.25',
    answer: 0.5,
    kind: 'decimal' as const,
  };

  const fracQuestion = {
    key: 'frac-1',
    category: 'fractions',
    difficulty: 'medium' as const,
    prompt: '1/4 + 1/4',
    answer: 0.5,
    answerLabel: '1/2',
    kind: 'fraction' as const,
  };

  const choiceQuestion = {
    key: 'choice-1',
    category: 'compare',
    difficulty: 'medium' as const,
    prompt: '9 ? 4',
    answer: 0,
    kind: 'choice' as const,
    choices: ['>', '<', '='],
    choiceIndex: 0,
  };

  test('detects complete multi-digit answers without waiting for enter', () => {
    expect(shouldAutoSubmit(intQuestion, '')).toBeNull();
    expect(shouldAutoSubmit(intQuestion, '9')).toBeNull();
    expect(shouldAutoSubmit(intQuestion, '95')).toBeNull();
    expect(shouldAutoSubmit(intQuestion, '96')).toEqual({ correct: true, accepted: '96' });
  });

  test('ignores incomplete punctuation and detects negative, decimal, and fraction matches', () => {
    expect(shouldAutoSubmit(negQuestion, '-')).toBeNull();
    expect(shouldAutoSubmit(negQuestion, '-1')).toBeNull();
    expect(shouldAutoSubmit(negQuestion, '-12')).toEqual({ correct: true, accepted: '-12' });

    expect(shouldAutoSubmit(decQuestion, '0.')).toBeNull();
    expect(shouldAutoSubmit(decQuestion, '0.5')).toEqual({ correct: true, accepted: '0.5' });

    expect(shouldAutoSubmit(fracQuestion, '1/')).toBeNull();
    expect(shouldAutoSubmit(fracQuestion, '1/2')).toEqual({ correct: true, accepted: '1/2' });
    expect(shouldAutoSubmit(fracQuestion, '0.5')).toEqual({ correct: true, accepted: '1/2' });
  });

  test('never auto-submits choice questions or null', () => {
    expect(shouldAutoSubmit(choiceQuestion, '0')).toBeNull();
    expect(shouldAutoSubmit(null, '96')).toBeNull();
  });
});

describe('expanded curriculum, challenges, and learning library', () => {
  test('squares cover 1..50+ and cubes cover 1..30 across difficulties', () => {
    const hardSq = Array.from({ length: 120 }, (_, i) =>
      createQuestion('squares', 'hard', mulberry32(i + 1)).answer,
    );
    expect(Math.max(...hardSq)).toBeGreaterThan(900); // > 30^2

    const expertCubes = Array.from({ length: 120 }, (_, i) =>
      createQuestion('cubes', 'expert', mulberry32(i + 1)).answer,
    );
    expect(Math.max(...expertCubes)).toBeLessThanOrEqual(27000); // <= 30^3
    expect(Math.max(...expertCubes)).toBeGreaterThan(8000); // > 20^3
  });

  test('fractions include percentage and decimal equivalents alongside operations', () => {
    const prompts = Array.from({ length: 200 }, (_, i) =>
      createQuestion('fractions', 'medium', mulberry32(i + 1)).prompt,
    );
    expect(prompts.some((p) => p.includes('?%') || p.includes('% as fraction'))).toBe(true);
  });

  test('accuracy_challenge and no_mistake generate complete diverse workouts', () => {
    const accWorkout = createWorkout('accuracy_challenge', 'medium', 12, mulberry32(42));
    const nmWorkout = createWorkout('no_mistake', 'hard', 12, mulberry32(99));
    expect(accWorkout).toHaveLength(12);
    expect(nmWorkout).toHaveLength(12);
    expect(accWorkout.every((q) => q.category === 'accuracy_challenge')).toBe(true);
    expect(nmWorkout.every((q) => q.category === 'no_mistake')).toBe(true);
  });

  test('learning library contains all 12 mental math shortcut lessons with practice checks', () => {
    const requiredIds = [
      'shortcut_mul_powers',
      'shortcut_square_ending_5',
      'shortcut_square_near_50_100',
      'shortcut_mul_near_100',
      'shortcut_fast_percent',
      'shortcut_successive_percent',
      'shortcut_fraction_compare',
      'shortcut_fast_ratio',
      'shortcut_approximation',
      'shortcut_division',
      'shortcut_vedic',
      'shortcut_decomposition',
    ];
    for (const id of requiredIds) {
      const lesson = LESSONS.find((l) => l.id === id);
      expect(lesson).toBeDefined();
      expect(lesson!.examples.length).toBeGreaterThanOrEqual(3);
      expect(lesson!.steps.length).toBeGreaterThanOrEqual(4);
      expect((lesson!.practice ?? []).length).toBeGreaterThanOrEqual(3);
    }
  });

  test('viewport helpers compute responsive columns and safe insets cleanly', () => {
    const vp = getViewport();
    expect(vp.dpWidth).toBeGreaterThan(0);
    expect(vp.chartWidth).toBeGreaterThanOrEqual(220);
    expect(vp.topInset).toBeGreaterThanOrEqual(0);
    expect(chunkRows([1, 2, 3, 4, 5, 6, 7], 3)).toEqual([[1, 2, 3], [4, 5, 6], [7]]);
  });

  test('multiplication table chart helpers cover 1..50 ranges and multiplier limits', () => {
    expect(TABLE_RANGES).toHaveLength(5);
    expect(TABLE_MULTIPLIER_LIMITS).toEqual([10, 12, 20, 50]);
    expect(rangeIndexForTable(1)).toBe(0);
    expect(rangeIndexForTable(41)).toBe(4);
    expect(rangeIndexForTable(50)).toBe(4);
    expect(tablesInRange(TABLE_RANGES[4])).toEqual([41, 42, 43, 44, 45, 46, 47, 48, 49, 50]);

    const entries = tableEntries(41, 12);
    expect(entries).toHaveLength(12);
    expect(entries[0]).toEqual({ left: 41, right: 1, product: 41 });
    expect(entries[11]).toEqual({ left: 41, right: 12, product: 492 });

    const fifty = tableEntries(50, 50);
    expect(fifty).toHaveLength(50);
    expect(fifty[49]).toEqual({ left: 50, right: 50, product: 2500 });
  });

  test('every achievement has a matching custom SVG badge palette', () => {
    expect(ACHIEVEMENTS.length).toBe(16);
    for (const ach of ACHIEVEMENTS) {
      expect(BADGE_PALETTES[ach.id]).toBeDefined();
    }
  });

  test('competitive rank ladder resolves all 15 tiers and XP boundaries', () => {
    expect(RANKS).toHaveLength(15);
    expect(rankFromXp(0).rank.id).toBe('iron');
    expect(rankFromXp(499).rank.id).toBe('iron');
    expect(rankFromXp(500).rank.id).toBe('copper');
    expect(rankFromXp(1000).rank.id).toBe('bronze');
    expect(rankFromXp(2000).rank.id).toBe('silver');
    expect(rankFromXp(3500).rank.id).toBe('gold');
    expect(rankFromXp(5500).rank.id).toBe('platinum');
    expect(rankFromXp(8000).rank.id).toBe('emerald');
    expect(rankFromXp(11000).rank.id).toBe('ruby');
    expect(rankFromXp(14500).rank.id).toBe('sapphire');
    expect(rankFromXp(18500).rank.id).toBe('amethyst');
    expect(rankFromXp(23000).rank.id).toBe('diamond');
    expect(rankFromXp(30000).rank.id).toBe('master');
    expect(rankFromXp(40000).rank.id).toBe('grandmaster');
    expect(rankFromXp(55000).rank.id).toBe('legend');
    expect(rankFromXp(75000).rank.id).toBe('mythic');
    expect(rankFromXp(75000).nextRank).toBeNull();
    expect(formatRankRange(RANKS[0])).toBe('0–499 XP');
    expect(formatRankRange(RANKS[14])).toBe('75,000+ XP');

    const seasonal = weeklyAndSeasonalXp(emptyProfile());
    expect(seasonal.weeklyXp).toBe(0);
    expect(seasonal.seasonalXp).toBe(0);
    expect(seasonal.seasonTarget).toBe(2000);
  });
});
