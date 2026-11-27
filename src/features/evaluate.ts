import type { AnswerEvaluation, Question } from './types.js';
import { roundTo } from '../utils/math.js';

const TOLERANCE = 1e-6;

/**
 * Parses the user's keystrokes into a number, or returns null when the input
 * is not a valid number at all (empty, "1.2.3", "--5", ...).
 */
export function parseNumericInput(raw: string): number | null {
  const value = raw.trim();
  if (value === '' || value === '-' || value === '.' || value === '-.') return null;
  if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Parses `3/4`, `1 1/2` and plain decimals into a single number. */
export function parseFractionInput(raw: string): number | null {
  const value = raw.trim().replace(/\s+/g, ' ');
  if (value === '') return null;

  const improper = /^(-?\d+)\s*\/\s*(-?\d+)$/.exec(value);
  if (improper) {
    const numerator = Number(improper[1]);
    const denominator = Number(improper[2]);
    if (denominator === 0) return null;
    return numerator / denominator;
  }

  const mixed = /^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(value);
  if (mixed) {
    const denominator = Number(mixed[3]);
    if (denominator === 0) return null;
    const whole = Number(mixed[1]);
    const sign = whole < 0 ? -1 : 1;
    return whole + sign * (Number(mixed[2]) / denominator);
  }

  return parseNumericInput(value);
}

/** Normalises a raw input string for comparison against `expected`. */
function normalise(value: string): string {
  return value.replace(/\s+/g, '').toLowerCase();
}

function numbersEqual(a: number, b: number): boolean {
  if (Number.isInteger(a) && Number.isInteger(b)) return a === b;
  return Math.abs(a - b) <= TOLERANCE;
}

/**
 * The single source of truth for "is this answer correct?".
 * Handles integers, decimals, fractions (typed as `3/4` or `0.75`) and
 * multiple-choice questions.
 */
export function evaluateAnswer(question: Question, rawInput: string): AnswerEvaluation {
  const input = rawInput.trim();
  const accepted = question.answerLabel ?? formatAnswer(question.answer);

  if (question.kind === 'choice') {
    const choices = question.choices ?? [];
    const index = Number(input);
    if (Number.isInteger(index) && index >= 0 && index < choices.length) {
      const correct = index === question.choiceIndex;
      return { correct, accepted: choices[question.choiceIndex ?? 0] ?? accepted };
    }
    const byText = choices.findIndex((c) => normalise(c) === normalise(input));
    if (byText >= 0) {
      return {
        correct: byText === question.choiceIndex,
        accepted: choices[question.choiceIndex ?? 0] ?? accepted,
      };
    }
    return { correct: false, accepted: choices[question.choiceIndex ?? 0] ?? accepted };
  }

  if (question.kind === 'fraction') {
    const parsed = parseFractionInput(input);
    if (parsed === null) return { correct: false, accepted };
    return { correct: numbersEqual(parsed, question.answer), accepted };
  }

  const parsed = parseNumericInput(input);
  if (parsed === null) return { correct: false, accepted };
  return { correct: numbersEqual(parsed, question.answer), accepted };
}

/**
 * Checks whether in-progress keypad typing already equals a valid correct answer,
 * so the workout can advance automatically without requiring an Enter press.
 */
export function shouldAutoSubmit(
  question: Question | null | undefined,
  rawInput: string,
): AnswerEvaluation | null {
  if (!question || question.kind === 'choice') return null;
  const trimmed = rawInput.trim();
  if (
    trimmed === '' ||
    trimmed === '-' ||
    trimmed === '.' ||
    trimmed === '-.' ||
    trimmed.endsWith('.') ||
    trimmed.endsWith('/')
  ) {
    return null;
  }
  const evaluation = evaluateAnswer(question, trimmed);
  return evaluation.correct ? evaluation : null;
}

export function formatAnswer(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (Number.isInteger(value)) return String(value);
  return String(roundTo(value, 4));
}

/** Guards keystrokes so the answer box can never hold nonsense. */
export function appendInput(
  current: string,
  key: string,
  allowsDecimal: boolean,
  allowsNegative: boolean,
  allowsFraction = false,
): string {
  if (key === 'back') return current.slice(0, -1);
  if (key === 'clear') return '';
  if ((key === '-' || key === 'sign') && !allowsNegative) return current;
  if (key === '.' && !allowsDecimal) return current;
  if (key === '/' && !allowsFraction) return current;

  let next = current;
  if (key === '-' || key === 'sign') {
    next = current.startsWith('-') ? current.slice(1) : `-${current}`;
  } else if (key === '/') {
    if (current === '' || current === '-' || current.includes('/') || current.includes('.')) {
      return current;
    }
    next = `${current}/`;
  } else if (key === '.') {
    if (current.includes('.') || current.includes('/')) return current;
    next = current === '' || current === '-' ? `${current}0.` : `${current}.`;
  } else {
    // A single leading zero is never useful: "0" -> "5", but "0.5" keeps it.
    if (current === '0') next = key;
    else if (current === '-0') next = `-${key}`;
    else next = current + key;
  }

  // Reject a second minus sign anywhere but the front.
  if (next.indexOf('-', 1) !== -1) return current;
  return next;
}
