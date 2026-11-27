/**
 * Small numeric helpers shared by the question engine and the UI.
 * Everything here is pure and allocation-free where possible.
 */

/** Round to `places` decimals without the float noise of `toFixed`. */
export function roundTo(value: number, places = 2): number {
  const factor = 10 ** places;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/** True when the value is a whole number. */
export function isInteger(value: number): boolean {
  return Number.isFinite(value) && Math.abs(value - Math.round(value)) < 1e-9;
}

/** Greatest common divisor (Euclid). */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.round(a) * Math.round(b)) / gcd(a, b);
}

/** Perfect integer root, or null when `value` is not a perfect square. */
export function perfectRoot(value: number, degree: 2 | 3): number | null {
  if (!Number.isFinite(value) || value < 0) return null;
  const root = Math.round(Math.pow(value, 1 / degree));
  for (let candidate = root - 1; candidate <= root + 1; candidate++) {
    if (Math.pow(candidate, degree) === value) return candidate;
  }
  return null;
}

export function isPerfectSquare(value: number): boolean {
  return perfectRoot(value, 2) !== null;
}

export function isPerfectCube(value: number): boolean {
  return perfectRoot(value, 3) !== null;
}

/** Safe `Math.pow` that refuses to produce Infinity/NaN answers. */
export function safePow(base: number, exponent: number): number | null {
  if (!Number.isFinite(base) || !Number.isFinite(exponent)) return null;
  if (exponent < 0 && base === 0) return null;
  const result = Math.pow(base, exponent);
  return Number.isFinite(result) ? result : null;
}

/**
 * Percentage of `value` with `percent`, e.g. 15% of 240 = 36.
 * Always returns an exact-to-2-decimals number.
 */
export function percentOf(percent: number, value: number): number {
  return roundTo((percent * value) / 100, 4);
}

/** Formats a number the way the app displays it (no thousands separators). */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (isInteger(value)) return String(Math.round(value));
  const rounded = roundTo(value, 4);
  return String(rounded);
}
