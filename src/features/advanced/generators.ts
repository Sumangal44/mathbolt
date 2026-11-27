import type { Question } from '../types.js';
import { profileFor } from '../profile.js';
import { randomInt, chance, type Rng } from '../../utils/rng.js';
import { roundTo, gcd } from '../../utils/math.js';
import { baseQuestion, keyFor, type GenCtx } from '../arithmetic/generators.js';

/* ------------------------------------------------------------------ */
/* Squares / square roots                                              */
/* ------------------------------------------------------------------ */

function squareRange(difficulty: GenCtx['difficulty']): [number, number] {
  switch (difficulty) {
    case 'easy': return [1, 15];
    case 'medium': return [6, 30];
    case 'hard': return [11, 50];
    case 'challenging': return [15, 75];
    default: return [21, 100];
  }
}

function cubeRange(difficulty: GenCtx['difficulty']): [number, number] {
  switch (difficulty) {
    case 'easy': return [1, 10];
    case 'medium': return [2, 15];
    case 'hard': return [4, 22];
    case 'challenging': return [8, 26];
    default: return [10, 30];
  }
}

export function squareQuestion(ctx: GenCtx): Question {
  const [min, max] = squareRange(ctx.difficulty);
  const n = randomInt(ctx.rng, min, max);
  const answer = n * n;
  return baseQuestion('squares', ctx.difficulty, `${n}²`, answer, {
    explanation: `${n} × ${n} = ${answer}`,
  });
}

export function squareRootQuestion(ctx: GenCtx): Question {
  const [min, max] = squareRange(ctx.difficulty);
  const n = randomInt(ctx.rng, min, max);
  const square = n * n;
  return baseQuestion('square_roots', ctx.difficulty, `√${square}`, n, {
    explanation: `${n}² = ${square}, so √${square} = ${n}`,
  });
}

/* ------------------------------------------------------------------ */
/* Cubes / cube roots                                                  */
/* ------------------------------------------------------------------ */

export function cubeQuestion(ctx: GenCtx): Question {
  const [min, max] = cubeRange(ctx.difficulty);
  const n = randomInt(ctx.rng, min, max);
  const answer = n * n * n;
  return baseQuestion('cubes', ctx.difficulty, `${n}³`, answer, {
    explanation: `${n} × ${n} × ${n} = ${answer}`,
  });
}

export function cubeRootQuestion(ctx: GenCtx): Question {
  const [min, max] = cubeRange(ctx.difficulty);
  const n = randomInt(ctx.rng, min, max);
  const cube = n * n * n;
  return baseQuestion('cube_roots', ctx.difficulty, `∛${cube}`, n, {
    explanation: `${n}³ = ${cube}, so ∛${cube} = ${n}`,
  });
}

/* ------------------------------------------------------------------ */
/* Exponents                                                           */
/* ------------------------------------------------------------------ */

export function exponentQuestion(ctx: GenCtx): Question {
  const profile = profileFor(ctx.difficulty);
  const [minBase, maxBase] = profile.base;
  const [minExp, maxExp] = profile.exponent;

  for (let attempt = 0; attempt < 24; attempt++) {
    const base = randomInt(ctx.rng, minBase, Math.min(maxBase, 20));
    const exponent = randomInt(ctx.rng, minExp, maxExp);
    const answer = Math.pow(base, exponent);
    // Keep answers inside exact-integer range so typing stays pleasant.
    if (!Number.isInteger(answer) || answer > 1_000_000_000) continue;
    return baseQuestion('exponents', ctx.difficulty, `${base}^${exponent}`, answer, {
      explanation: `${base}^${exponent} means ${Array.from({ length: exponent }, () => base).join(' × ')}`,
    });
  }

  return baseQuestion('exponents', ctx.difficulty, '5^2', 25);
}

/* ------------------------------------------------------------------ */
/* Percentages                                                         */
/* ------------------------------------------------------------------ */

export function percentageQuestion(ctx: GenCtx): Question {
  const { pct, whole } = profileFor(ctx.difficulty).percent;
  const percent = randomInt(ctx.rng, pct[0], pct[1]);
  const value = randomInt(ctx.rng, whole[0], whole[1]);

  // Snap the whole to a multiple of 100/GCD so classic shortcuts apply.
  const useRoundBase = chance(ctx.rng, 0.5);
  const base = useRoundBase
    ? Math.max(10, Math.round(value / 100) * 100)
    : value;

  const kind = ctx.rng();

  if (kind < 0.6) {
    const answer = roundTo((percent * base) / 100, 2);
    return baseQuestion('percentages', ctx.difficulty, `${percent}% of ${base}`, answer, {
      kind: Number.isInteger(answer) ? 'integer' : 'decimal',
      explanation: `${percent}% = ${percent}/100, so ${percent}/100 × ${base} = ${answer}`,
    });
  }

  if (kind < 0.85) {
    // "X is p% of what?"
    const part = roundTo((percent * base) / 100, 2);
    const answer = base;
    return baseQuestion('percentages', ctx.difficulty, `${part} is ${percent}% of ?`, answer, {
      kind: Number.isInteger(answer) ? 'integer' : 'decimal',
      explanation: `part ÷ percent × 100 = ${part} ÷ ${percent} × 100 = ${answer}`,
    });
  }

  // "What percent is A of B?" — pick clean factor so percentage is exact.
  const cleanPcts = [5, 10, 12.5, 15, 20, 25, 30, 40, 50, 60, 75, 80, 90];
  const chosenPct = cleanPcts[Math.floor(ctx.rng() * cleanPcts.length)];
  const stepBase = chosenPct === 12.5 ? 8 : chosenPct % 10 === 0 ? 10 : 20;
  const mult = randomInt(ctx.rng, 1, Math.max(2, Math.floor(whole[1] / stepBase)));
  const b = mult * stepBase;
  const a = roundTo((chosenPct * b) / 100, 2);
  return baseQuestion('percentages', ctx.difficulty, `?% of ${b} = ${a}`, chosenPct, {
    kind: Number.isInteger(chosenPct) ? 'integer' : 'decimal',
    explanation: `${a} ÷ ${b} × 100 = ${chosenPct}%`,
  });
}

/* ------------------------------------------------------------------ */
/* Fractions                                                           */
/* ------------------------------------------------------------------ */

interface Fraction {
  n: number;
  d: number;
}

function makeFraction(rng: Rng, maxDenominator: number): Fraction {
  const d = randomInt(rng, 2, maxDenominator);
  const n = randomInt(rng, 1, d - 1);
  return { n, d };
}

function fractionLabel(f: Fraction): string {
  return `${f.n}/${f.d}`;
}

const BENCHMARK_FRACTIONS: ReadonlyArray<{ n: number; d: number; pct: number; dec: number }> = [
  { n: 1, d: 2, pct: 50, dec: 0.5 },
  { n: 1, d: 4, pct: 25, dec: 0.25 },
  { n: 3, d: 4, pct: 75, dec: 0.75 },
  { n: 1, d: 5, pct: 20, dec: 0.2 },
  { n: 2, d: 5, pct: 40, dec: 0.4 },
  { n: 3, d: 5, pct: 60, dec: 0.6 },
  { n: 4, d: 5, pct: 80, dec: 0.8 },
  { n: 1, d: 8, pct: 12.5, dec: 0.125 },
  { n: 3, d: 8, pct: 37.5, dec: 0.375 },
  { n: 5, d: 8, pct: 62.5, dec: 0.625 },
  { n: 7, d: 8, pct: 87.5, dec: 0.875 },
  { n: 1, d: 10, pct: 10, dec: 0.1 },
  { n: 3, d: 10, pct: 30, dec: 0.3 },
  { n: 7, d: 10, pct: 70, dec: 0.7 },
  { n: 9, d: 10, pct: 90, dec: 0.9 },
  { n: 1, d: 16, pct: 6.25, dec: 0.0625 },
  { n: 1, d: 20, pct: 5, dec: 0.05 },
  { n: 1, d: 25, pct: 4, dec: 0.04 },
  { n: 1, d: 40, pct: 2.5, dec: 0.025 },
  { n: 1, d: 50, pct: 2, dec: 0.02 },
];

export function fractionQuestion(ctx: GenCtx): Question {
  const maxDenominator = ctx.difficulty === 'easy' ? 6 : ctx.difficulty === 'medium' ? 10 : 16;
  const operation = ctx.rng();

  if (operation < 0.28) {
    // Addition with a shared denominator - keeps mental math honest.
    const d = randomInt(ctx.rng, 2, maxDenominator);
    const n1 = randomInt(ctx.rng, 1, d - 1);
    const n2 = randomInt(ctx.rng, 1, d - n1);
    const answer = n1 + n2;
    const prompt = `${n1}/${d} + ${n2}/${d}`;
    return baseQuestion('fractions', ctx.difficulty, prompt, answer / d, {
      kind: 'fraction',
      answerLabel: `${answer}/${d}`,
      explanation: `Same denominator: (${n1} + ${n2})/${d} = ${answer}/${d}`,
    });
  }

  if (operation < 0.48) {
    const d = randomInt(ctx.rng, 2, maxDenominator);
    const n1 = randomInt(ctx.rng, 2, d);
    const n2 = randomInt(ctx.rng, 1, n1 - 1);
    const answer = n1 - n2;
    const prompt = `${n1}/${d} − ${n2}/${d}`;
    return baseQuestion('fractions', ctx.difficulty, prompt, answer / d, {
      kind: 'fraction',
      answerLabel: `${answer}/${d}`,
      explanation: `Same denominator: (${n1} − ${n2})/${d} = ${answer}/${d}`,
    });
  }

  if (operation < 0.68) {
    const a = makeFraction(ctx.rng, maxDenominator);
    const b = makeFraction(ctx.rng, maxDenominator);
    const numerator = a.n * b.n;
    const denominator = a.d * b.d;
    const divisor = gcd(numerator, denominator) || 1;
    const simplifiedN = numerator / divisor;
    const simplifiedD = denominator / divisor;
    return baseQuestion('fractions', ctx.difficulty, `${fractionLabel(a)} × ${fractionLabel(b)}`, numerator / denominator, {
      kind: 'fraction',
      answerLabel: simplifiedD === 1 ? `${simplifiedN}` : `${simplifiedN}/${simplifiedD}`,
      explanation: `Multiply across: ${a.n}×${b.n} / ${a.d}×${b.d} = ${numerator}/${denominator}`,
    });
  }

  if (operation < 0.86) {
    const limit = ctx.difficulty === 'easy' ? 7 : ctx.difficulty === 'medium' ? 15 : BENCHMARK_FRACTIONS.length;
    const item = BENCHMARK_FRACTIONS[Math.floor(ctx.rng() * limit)];
    if (chance(ctx.rng, 0.5)) {
      return baseQuestion('fractions', ctx.difficulty, `${item.n}/${item.d} = ?%`, item.pct, {
        kind: 'decimal',
        answerLabel: `${item.pct}%`,
        explanation: `${item.n}/${item.d} = ${item.dec} = ${item.pct}%`,
      });
    }
    return baseQuestion('fractions', ctx.difficulty, `${item.pct}% as fraction`, item.n / item.d, {
      kind: 'fraction',
      answerLabel: `${item.n}/${item.d}`,
      explanation: `${item.pct}% = ${item.pct}/100 = ${item.n}/${item.d}`,
    });
  }

  // Simplify a fraction to lowest terms.
  const d = randomInt(ctx.rng, 3, maxDenominator * 2);
  const factor = randomInt(ctx.rng, 2, Math.max(2, Math.floor(d / 2)));
  const reducedD = d % factor === 0 ? d : d + ((factor - (d % factor)) % factor);
  if (reducedD % factor !== 0 || reducedD / factor < 2) {
    return fractionQuestion(ctx);
  }
  const reducedN = randomInt(ctx.rng, 1, reducedD - 1);
  if (reducedN % factor !== 0) return fractionQuestion(ctx);
  const n = reducedN / factor;
  const dd = reducedD / factor;
  return baseQuestion('fractions', ctx.difficulty, `Simplify ${reducedN}/${reducedD}`, n / dd, {
    kind: 'fraction',
    answerLabel: dd === 1 ? `${n}` : `${n}/${dd}`,
    explanation: `Divide numerator and denominator by ${factor}: ${reducedN}/${reducedD} = ${n}/${dd}`,
  });
}

/* ------------------------------------------------------------------ */
/* Roots helper (used by the memory generator too)                     */
/* ------------------------------------------------------------------ */

export function sequenceSum(rng: Rng, terms: number, min: number, max: number): number {
  let total = 0;
  for (let i = 0; i < terms; i++) total += randomInt(rng, min, max);
  return total;
}

export { randomInt, keyFor };
export type { GenCtx };
