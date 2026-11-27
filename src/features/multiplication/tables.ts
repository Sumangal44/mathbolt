import type { Question } from '../types.js';
import { profileFor } from '../profile.js';
import { randomInt } from '../../utils/rng.js';
import { baseQuestion, type GenCtx } from '../arithmetic/generators.js';

/** Every multiplication table the app teaches, from 1 to 50. */
export const TABLES: readonly number[] = Array.from({ length: 50 }, (_, i) => i + 1);

/** Largest multiplier practised at each difficulty. */
function multiplierMax(difficulty: GenCtx['difficulty']): number {
  switch (difficulty) {
    case 'easy': return 5;
    case 'medium': return 10;
    case 'hard': return 12;
    case 'challenging': return 15;
    default: return 20;
  }
}

/**
 * Forward table drill: `7 × 8 = ?`.
 * `table` pins the left-hand factor, `undefined` picks one at random.
 */
export function tablesQuestion(ctx: GenCtx, table?: number): Question {
  const left = table ?? TABLES[Math.floor(ctx.rng() * TABLES.length)];
  const right = randomInt(ctx.rng, 1, multiplierMax(ctx.difficulty));
  const prompt = `${left} × ${right}`;
  return baseQuestion('tables', ctx.difficulty, prompt, left * right, {
    explanation: `${left} × ${right} = ${left * right}`,
  });
}

/**
 * Reverse table drill - the multiplication-table equivalent of division:
 * `56 ÷ 8 = ?` or `7 × ? = 56`.
 */
export function tablesReverseQuestion(ctx: GenCtx, table?: number): Question {
  const left = table ?? TABLES[Math.floor(ctx.rng() * TABLES.length)];
  const right = randomInt(ctx.rng, 1, multiplierMax(ctx.difficulty));
  const product = left * right;

  if (ctx.rng() < 0.5) {
    return baseQuestion('tables_reverse', ctx.difficulty, `${product} ÷ ${left}`, right, {
      explanation: `${left} × ${right} = ${product}, so ${product} ÷ ${left} = ${right}`,
    });
  }
  return baseQuestion('tables_reverse', ctx.difficulty, `${left} × ? = ${product}`, right, {
    explanation: `${left} × ${right} = ${product}`,
  });
}

/** Random table practice across the full 1-50 range. */
export function tablesRandomQuestion(ctx: GenCtx): Question {
  return tablesQuestion(ctx);
}

/**
 * Sequential learning order used by the "learn a table" flow: the first half
 * of the table ascending, then descending, so learners see both directions.
 */
export function sequentialTableOrder(table: number, max: number): number[] {
  const ascending = Array.from({ length: max }, (_, i) => i + 1);
  const descending = ascending.slice().reverse();
  return [...ascending, ...descending];
}

/** Per-table accuracy used for the mastery grid. */
export function tableMasteryKey(table: number): string {
  return `table:${table}`;
}

export function easyProfileRange() {
  return profileFor('easy').mul;
}
