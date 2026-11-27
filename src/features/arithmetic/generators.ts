import type { Difficulty, Question } from '../types.js';
import { profileFor } from '../profile.js';
import { chance, randomInt, type Rng } from '../../utils/rng.js';
import { roundTo } from '../../utils/math.js';

export interface GenCtx {
  rng: Rng;
  difficulty: Difficulty;
}

export function keyFor(category: string, prompt: string): string {
  return `${category}|${prompt}`;
}

export function baseQuestion(
  category: string,
  difficulty: Difficulty,
  prompt: string,
  answer: number,
  extra: Partial<Question> = {},
): Question {
  return {
    key: keyFor(category, prompt),
    prompt,
    answer,
    kind: 'integer',
    category,
    difficulty,
    ...extra,
  };
}

/* ------------------------------------------------------------------ */
/* Addition                                                            */
/* ------------------------------------------------------------------ */

export function additionQuestion(ctx: GenCtx): Question {
  const p = profileFor(ctx.difficulty).add;
  const a = randomInt(ctx.rng, p.a[0], p.a[1]);
  const b = randomInt(ctx.rng, p.b[0], p.b[1]);
  return baseQuestion('addition', ctx.difficulty, `${a} + ${b}`, a + b);
}

/* ------------------------------------------------------------------ */
/* Subtraction                                                         */
/* ------------------------------------------------------------------ */

export function subtractionQuestion(ctx: GenCtx): Question {
  const p = profileFor(ctx.difficulty).add;
  let a = randomInt(ctx.rng, p.a[0], p.a[1]);
  let b = randomInt(ctx.rng, p.b[0], p.b[1]);

  const allowNegative = chance(ctx.rng, profileFor(ctx.difficulty).negativeChance);
  if (!allowNegative && b > a) {
    const swap = a;
    a = Math.max(a, b);
    b = swap;
    if (b > a) b = randomInt(ctx.rng, 1, Math.max(1, a));
  }

  return baseQuestion('subtraction', ctx.difficulty, `${a} − ${b}`, a - b);
}

/* ------------------------------------------------------------------ */
/* Multiplication                                                      */
/* ------------------------------------------------------------------ */

export function multiplicationQuestion(ctx: GenCtx): Question {
  const p = profileFor(ctx.difficulty).mul;
  const a = randomInt(ctx.rng, p.a[0], p.a[1]);
  const b = randomInt(ctx.rng, p.b[0], p.b[1]);
  return baseQuestion('multiplication', ctx.difficulty, `${a} × ${b}`, a * b);
}

/* ------------------------------------------------------------------ */
/* Division - always exact, never divided by zero                      */
/* ------------------------------------------------------------------ */

export function divisionQuestion(ctx: GenCtx): Question {
  const p = profileFor(ctx.difficulty).div;
  const divisor = Math.max(2, randomInt(ctx.rng, p.divisor[0], p.divisor[1]));
  const quotient = Math.max(2, randomInt(ctx.rng, p.quotient[0], p.quotient[1]));
  const dividend = divisor * quotient;
  return baseQuestion('division', ctx.difficulty, `${dividend} ÷ ${divisor}`, quotient);
}

/* ------------------------------------------------------------------ */
/* Mixed arithmetic                                                    */
/* ------------------------------------------------------------------ */

const MIXED_KINDS = ['addition', 'subtraction', 'multiplication', 'division'] as const;

export function mixedQuestion(ctx: GenCtx): Question {
  const kind = MIXED_KINDS[Math.floor(ctx.rng() * MIXED_KINDS.length)];
  const question = singleQuestion(kind, ctx);
  return { ...question, category: 'mixed', key: keyFor('mixed', question.prompt) };
}

export function singleQuestion(kind: string, ctx: GenCtx): Question {
  switch (kind) {
    case 'addition':
      return additionQuestion(ctx);
    case 'subtraction':
      return subtractionQuestion(ctx);
    case 'multiplication':
      return multiplicationQuestion(ctx);
    case 'division':
      return divisionQuestion(ctx);
    default:
      return additionQuestion(ctx);
  }
}

/* ------------------------------------------------------------------ */
/* Challenge - weighted soup of every generator                        */
/* ------------------------------------------------------------------ */

const CHALLENGE_POOL: readonly string[] = [
  'addition', 'addition', 'subtraction', 'subtraction',
  'multiplication', 'multiplication', 'division',
  'squares', 'square_roots', 'cubes', 'percentages',
  'decimals', 'missing', 'exponents', 'fractions',
];

export function challengeQuestion(ctx: GenCtx): Question {
  const kind = CHALLENGE_POOL[Math.floor(ctx.rng() * CHALLENGE_POOL.length)];
  const question = singleQuestion(kind, ctx);
  return { ...question, category: 'challenge', key: keyFor('challenge', question.prompt) };
}

/* ------------------------------------------------------------------ */
/* Missing number:  a + ? = c                                          */
/* ------------------------------------------------------------------ */

export function missingNumberQuestion(ctx: GenCtx): Question {
  const p = profileFor(ctx.difficulty).add;
  const a = randomInt(ctx.rng, p.a[0], p.a[1]);
  const b = randomInt(ctx.rng, p.b[0], p.b[1]);
  const operator = ['+', '−', '×', '÷'][Math.floor(ctx.rng() * 4)];

  let total: number;
  let blank: number;
  let prompt: string;

  switch (operator) {
    case '−':
      total = a + b;
      blank = b;
      prompt = `${total} − ? = ${a}`;
      break;
    case '×': {
      const factor = randomInt(ctx.rng, 2, Math.min(12, Math.max(2, p.b[1])));
      total = a * factor;
      blank = factor;
      prompt = `${a} × ? = ${total}`;
      break;
    }
    case '÷': {
      const factor = randomInt(ctx.rng, 2, Math.min(12, Math.max(2, p.b[1])));
      total = a;
      blank = factor;
      prompt = `${a * factor} ÷ ? = ${a}`;
      break;
    }
    default:
      total = a + b;
      blank = b;
      prompt = `${a} + ? = ${total}`;
  }

  if (blank === 0) blank = 1;
  return baseQuestion('missing', ctx.difficulty, prompt, blank, {
    explanation: `${prompt.replace('?', String(blank))}`,
  });
}

/* ------------------------------------------------------------------ */
/* Compare - multiple choice                                           */
/* ------------------------------------------------------------------ */

const COMPARE_OPERATORS = ['>', '<', '='] as const;
type CompareOperator = (typeof COMPARE_OPERATORS)[number];

export function compareQuestion(ctx: GenCtx): Question {
  const p = profileFor(ctx.difficulty).add;
  const a = randomInt(ctx.rng, p.a[0], p.a[1]);
  let b = randomInt(ctx.rng, p.b[0], p.b[1]);

  const equalRoll = ctx.rng();
  if (equalRoll < 0.25) b = a;

  const operator: CompareOperator = a > b ? '>' : a < b ? '<' : '=';
  const prompt = `${a} ○ ${b}`;

  return {
    key: keyFor('compare', `${a}○${b}`),
    prompt,
    answer: 0,
    answerLabel: operator,
    kind: 'choice',
    choices: ['>', '<', '='],
    choiceIndex: COMPARE_OPERATORS.indexOf(operator),
    category: 'compare',
    difficulty: ctx.difficulty,
    explanation: `${a} ${operator} ${b}`,
  };
}

/* ------------------------------------------------------------------ */
/* Operator hunt:  8 ? 3 = 24                                          */
/* ------------------------------------------------------------------ */

const HUNT_OPERATORS = ['+', '−', '×', '÷'] as const;

export function operatorQuestion(ctx: GenCtx): Question {
  const p = profileFor(ctx.difficulty).mul;
  const operator = HUNT_OPERATORS[Math.floor(ctx.rng() * HUNT_OPERATORS.length)];
  let a = randomInt(ctx.rng, Math.max(2, p.a[0]), Math.min(p.a[1], 60));
  const b = randomInt(ctx.rng, 2, Math.min(p.b[1], 20));

  let result: number;
  switch (operator) {
    case '+':
      result = a + b;
      break;
    case '−':
      if (a < b) a = b + randomInt(ctx.rng, 1, 20);
      result = a - b;
      break;
    case '×':
      result = a * b;
      break;
    default: {
      // Exact division so ÷ is genuinely tested.
      const quotient = randomInt(ctx.rng, 2, Math.min(p.b[1], 20));
      a = b * quotient;
      result = quotient;
      break;
    }
  }

  return {
    key: keyFor('operator', `${a}?${b}=${result}`),
    prompt: `${a} ? ${b} = ${result}`,
    answer: 0,
    answerLabel: operator,
    kind: 'choice',
    choices: [...HUNT_OPERATORS],
    choiceIndex: HUNT_OPERATORS.indexOf(operator),
    category: 'operator',
    difficulty: ctx.difficulty,
    explanation: `${a} ${operator} ${b} = ${result}`,
  };
}

/* ------------------------------------------------------------------ */
/* Decimals                                                            */
/* ------------------------------------------------------------------ */

export function decimalQuestion(ctx: GenCtx): Question {
  const places = profileFor(ctx.difficulty).decimals;
  const scale = 10 ** places;
  const a = randomInt(ctx.rng, 15 * scale, 999 * scale) / scale;
  const b = randomInt(ctx.rng, 11 * scale, 499 * scale) / scale;
  const operator = ctx.rng() < 0.5 ? '+' : '−';

  const answer = operator === '+' ? roundTo(a + b, places) : roundTo(a - b, places);
  const symbol = operator === '+' ? '+' : '−';

  return baseQuestion('decimals', ctx.difficulty, `${a} ${symbol} ${b}`, answer, {
    kind: 'decimal',
    explanation: `Align the decimal points, then ${symbol === '+' ? 'add' : 'subtract'} column by column.`,
  });
}
