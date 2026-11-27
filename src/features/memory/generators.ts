import type { Question } from '../types.js';
import { profileFor } from '../profile.js';
import { randomInt } from '../../utils/rng.js';
import { baseQuestion, type GenCtx } from '../arithmetic/generators.js';

/**
 * Arithmetic memory drills. Each question carries a `memorize` card that the
 * workout screen shows first; only after the countdown does the actual prompt
 * and the answer box appear.
 */

export function memorySequenceQuestion(ctx: GenCtx): Question {
  const profile = profileFor(ctx.difficulty);
  const terms = profile.memoryTerms;
  const min = ctx.difficulty === 'easy' ? 1 : 10;
  const max = ctx.difficulty === 'expert' ? 999 : ctx.difficulty === 'easy' ? 9 : 99;

  const values: number[] = [];
  for (let i = 0; i < terms; i++) values.push(randomInt(ctx.rng, min, max));

  const sum = values.reduce((total, v) => total + v, 0);
  const askSum = ctx.rng() < 0.6;

  if (askSum) {
    return baseQuestion('memory_sequence', ctx.difficulty, 'What is the sum of the numbers?', sum, {
      memorize: {
        display: values.join('   '),
        labelKey: 'memory.memorizeSequence',
        seconds: profile.memorySeconds,
      },
      explanation: values.join(' + ') + ` = ${sum}`,
    });
  }

  const position = randomInt(ctx.rng, 1, terms);
  const answer = values[position - 1];
  const ordinal = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'][position - 1] ?? `${position}th`;
  return baseQuestion('memory_sequence', ctx.difficulty, `Which number was the ${ordinal}?`, answer, {
    memorize: {
      display: values.join('   '),
      labelKey: 'memory.memorizeSequence',
      seconds: profile.memorySeconds,
    },
    explanation: `The sequence was ${values.join(', ')}.`,
  });
}

const OPERATORS = ['+', '−', '+', '−'] as const;

export function memoryRunningQuestion(ctx: GenCtx): Question {
  const profile = profileFor(ctx.difficulty);
  const terms = Math.max(3, profile.memoryTerms - 1);
  const min = ctx.difficulty === 'easy' ? 1 : 5;
  const max = ctx.difficulty === 'expert' ? 99 : ctx.difficulty === 'easy' ? 15 : 50;

  let total = randomInt(ctx.rng, min, max);
  const parts: string[] = [String(total)];

  for (let i = 1; i < terms; i++) {
    const op = OPERATORS[Math.floor(ctx.rng() * OPERATORS.length)];
    const value = randomInt(ctx.rng, min, max);
    parts.push(op, String(value));
    total = op === '+' ? total + value : total - value;
  }

  const expression = parts.join(' ');
  return baseQuestion('memory_running', ctx.difficulty, 'What is the running total?', total, {
    memorize: {
      display: expression,
      labelKey: 'memory.memorizeRunning',
      seconds: Math.max(3, profile.memorySeconds - 1),
    },
    explanation: `${expression} = ${total}`,
  });
}

export function memoryRecallQuestion(ctx: GenCtx): Question {
  const profile = profileFor(ctx.difficulty);
  const digits = profile.memoryDigits;
  const lower = 10 ** (digits - 1);
  const upper = 10 ** digits - 1;
  const value = randomInt(ctx.rng, lower, upper);

  return baseQuestion('memory_recall', ctx.difficulty, 'Type the number you saw', value, {
    memorize: {
      display: String(value),
      labelKey: 'memory.memorizeRecall',
      seconds: profile.memorySeconds,
    },
    explanation: `The number was ${value}.`,
  });
}
