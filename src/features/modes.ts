import type { Difficulty, ModeGroup, ModeId } from './types.js';

export interface ModeMeta {
  id: ModeId;
  group: ModeGroup;
  /** i18n key - never a hard-coded display string. */
  labelKey: string;
  /** Icon glyph key resolved by <Icon />. */
  icon: string;
  /** Whether the numeric keypad must accept a decimal point. */
  allowsDecimal: boolean;
  /** Whether negative answers are possible. */
  allowsNegative: boolean;
  /** Base XP multiplier for this mode. */
  weight: number;
}

export const MODES: readonly ModeMeta[] = [
  { id: 'addition', group: 'basic', labelKey: 'mode.addition', icon: 'plus', allowsDecimal: false, allowsNegative: false, weight: 1 },
  { id: 'subtraction', group: 'basic', labelKey: 'mode.subtraction', icon: 'minus', allowsDecimal: false, allowsNegative: true, weight: 1 },
  { id: 'multiplication', group: 'basic', labelKey: 'mode.multiplication', icon: 'multiply', allowsDecimal: false, allowsNegative: false, weight: 1.2 },
  { id: 'division', group: 'basic', labelKey: 'mode.division', icon: 'divide', allowsDecimal: true, allowsNegative: false, weight: 1.3 },
  { id: 'mixed', group: 'basic', labelKey: 'mode.mixed', icon: 'shuffle', allowsDecimal: false, allowsNegative: true, weight: 1.2 },

  { id: 'squares', group: 'advanced', labelKey: 'mode.squares', icon: 'square', allowsDecimal: false, allowsNegative: false, weight: 1.4 },
  { id: 'square_roots', group: 'advanced', labelKey: 'mode.squareRoots', icon: 'root', allowsDecimal: false, allowsNegative: false, weight: 1.6 },
  { id: 'cubes', group: 'advanced', labelKey: 'mode.cubes', icon: 'cube', allowsDecimal: false, allowsNegative: false, weight: 1.5 },
  { id: 'cube_roots', group: 'advanced', labelKey: 'mode.cubeRoots', icon: 'root', allowsDecimal: false, allowsNegative: false, weight: 1.7 },
  { id: 'exponents', group: 'advanced', labelKey: 'mode.exponents', icon: 'power', allowsDecimal: false, allowsNegative: false, weight: 1.6 },
  { id: 'percentages', group: 'advanced', labelKey: 'mode.percentages', icon: 'percent', allowsDecimal: true, allowsNegative: false, weight: 1.5 },
  { id: 'fractions', group: 'advanced', labelKey: 'mode.fractions', icon: 'fraction', allowsDecimal: true, allowsNegative: false, weight: 1.7 },
  { id: 'decimals', group: 'advanced', labelKey: 'mode.decimals', icon: 'dot', allowsDecimal: true, allowsNegative: true, weight: 1.4 },
  { id: 'missing', group: 'advanced', labelKey: 'mode.missing', icon: 'question', allowsDecimal: true, allowsNegative: true, weight: 1.5 },
  { id: 'compare', group: 'advanced', labelKey: 'mode.compare', icon: 'compare', allowsDecimal: false, allowsNegative: true, weight: 1.2 },
  { id: 'operator', group: 'advanced', labelKey: 'mode.operator', icon: 'operator', allowsDecimal: false, allowsNegative: false, weight: 1.5 },

  { id: 'tables', group: 'tables', labelKey: 'mode.tables', icon: 'grid', allowsDecimal: false, allowsNegative: false, weight: 1.3 },
  { id: 'tables_reverse', group: 'tables', labelKey: 'mode.tablesReverse', icon: 'repeat', allowsDecimal: false, allowsNegative: false, weight: 1.5 },
  { id: 'tables_random', group: 'tables', labelKey: 'mode.tablesRandom', icon: 'dice', allowsDecimal: false, allowsNegative: false, weight: 1.5 },

  { id: 'memory_sequence', group: 'memory', labelKey: 'mode.memorySequence', icon: 'brain', allowsDecimal: false, allowsNegative: false, weight: 1.8 },
  { id: 'memory_running', group: 'memory', labelKey: 'mode.memoryRunning', icon: 'brain', allowsDecimal: true, allowsNegative: true, weight: 1.9 },
  { id: 'memory_recall', group: 'memory', labelKey: 'mode.memoryRecall', icon: 'brain', allowsDecimal: false, allowsNegative: false, weight: 1.8 },

  { id: 'challenge', group: 'mixed', labelKey: 'mode.challenge', icon: 'bolt', allowsDecimal: true, allowsNegative: true, weight: 2 },
  { id: 'accuracy_challenge', group: 'mixed', labelKey: 'mode.accuracyChallenge', icon: 'target', allowsDecimal: true, allowsNegative: true, weight: 2.1 },
  { id: 'no_mistake', group: 'mixed', labelKey: 'mode.noMistake', icon: 'shield', allowsDecimal: true, allowsNegative: true, weight: 2.2 },
];

const MODE_INDEX = new Map<string, ModeMeta>(MODES.map((m) => [m.id, m]));

export function getMode(id: ModeId): ModeMeta {
  const meta = MODE_INDEX.get(id);
  if (!meta) throw new Error(`Unknown practice mode: ${id}`);
  return meta;
}

export function modesInGroup(group: ModeGroup): ModeMeta[] {
  return MODES.filter((m) => m.group === group);
}

export function isModeId(value: string): value is ModeId {
  return MODE_INDEX.has(value);
}
