import type { ModeId } from '../../features/types.js';
import type { MessageKey } from '../../services/localization/index.js';

/**
 * Lesson content for the Learn section.
 *
 * Lesson bodies are authored content (English), while every piece of UI
 * chrome around them is localised through the message dictionaries.
 */

export interface WorkedExample {
  prompt: string;
  work: string;
  answer: string;
}

export type LessonGroup =
  | 'tables'
  | 'squares'
  | 'roots'
  | 'cubes'
  | 'exponents'
  | 'percentages'
  | 'fractions'
  | 'tricks'
  | 'methods';

export interface LessonPractice {
  prompt: string;
  choices: string[];
  answerIndex: number;
}

export interface Lesson {
  id: string;
  group: LessonGroup;
  icon: string;
  title: string;
  /** Rough reading time in minutes. */
  minutes: number;
  /** Practice mode launched by "Practise this topic". */
  mode: ModeId;
  explanation: string;
  examples: WorkedExample[];
  steps: string[];
  practice?: LessonPractice[];
}

export const LESSON_GROUP_LABEL_KEYS: Record<LessonGroup, MessageKey> = {
  tables: 'learn.group.tables',
  squares: 'learn.group.squares',
  roots: 'learn.group.roots',
  cubes: 'learn.group.cubes',
  exponents: 'learn.group.exponents',
  percentages: 'learn.group.percentages',
  fractions: 'learn.group.fractions',
  tricks: 'learn.group.tricks',
  methods: 'learn.group.methods',
};

export const LESSONS: Lesson[] = [
  {
    id: 'tables_basics',
    group: 'tables',
    icon: 'grid',
    title: 'Times tables up to 50',
    minutes: 5,
    mode: 'tables',
    explanation:
      'Multiplication tables 1 to 50 become effortless when you break any factor above 20 into tens and ones, or anchor around 25, 40, and 50. For example, 37 x 6 = (30 x 6) + (7 x 6) = 180 + 42 = 222.',
    examples: [
      { prompt: '24 x 8', work: '20 x 8 = 160 and 4 x 8 = 32, so 160 + 32', answer: '192' },
      { prompt: '38 x 7', work: '40 x 7 - 2 x 7 = 280 - 14', answer: '266' },
      { prompt: '46 x 5', work: 'Half of 46 is 23, times 10', answer: '230' },
    ],
    steps: [
      'Split factors from 21 to 50 into friendly tens + ones (or subtract from 50).',
      'Multiply each clean part separately.',
      'Combine the partial products left-to-right.',
      'Verify the last digit matches the units pattern.',
    ],
  },
  {
    id: 'tables_tricks',
    group: 'tricks',
    icon: 'sparkle',
    title: 'Fast multiplication tricks',
    minutes: 4,
    mode: 'multiplication',
    explanation:
      'A few patterns cover most of the "hard" tables. The 9s trick uses your fingers, the 11s trick doubles a digit, and any x5 is just half of x10.',
    examples: [
      { prompt: '9 x 7', work: '70 - 7 (ten times minus one time)', answer: '63' },
      { prompt: '11 x 43', work: '4 _ 3 with 4 + 3 = 7 in the middle', answer: '473' },
      { prompt: '25 x 8', work: '100 / 4 x 8 = 100 x 2', answer: '200' },
    ],
    steps: [
      'For x9: multiply by 10, then subtract once.',
      'For x11 of a two-digit number: write the digits with their sum between them.',
      'For x5: halve the number and multiply by 10.',
      'For x25: divide by 4 and multiply by 100.',
    ],
  },
  {
    id: 'estimation',
    group: 'tricks',
    icon: 'clock',
    title: 'Estimate before you calculate',
    minutes: 3,
    mode: 'mixed',
    explanation:
      'Rounding first turns ugly arithmetic into friendly arithmetic. Round each term to one or two significant digits, add or multiply, and you instantly know whether your exact answer is in the right ballpark.',
    examples: [
      { prompt: '493 + 217', work: 'Round to 500 + 220 = 720, exact is close to that', answer: '710' },
      { prompt: '19 x 6', work: '20 x 6 = 120, minus one 6', answer: '114' },
      { prompt: '998 - 485', work: '1000 - 485 = 515, minus 2', answer: '513' },
    ],
    steps: [
      'Round every number to its leading digit or two.',
      'Do the easy arithmetic on the rounded values.',
      'Adjust by the amount you rounded.',
      'Sanity-check: if your exact answer is far from the estimate, a digit slipped.',
    ],
  },
  {
    id: 'squares_basics',
    group: 'squares',
    icon: 'square',
    title: 'Squaring numbers',
    minutes: 4,
    mode: 'squares',
    explanation:
      'Squaring means multiplying a number by itself. Numbers ending in 5 are the easiest: keep the leading digits, multiply them by themselves plus one, and write 25 on the end.',
    examples: [
      { prompt: '35 x 35', work: '3 x 4 = 12, append 25', answer: '1225' },
      { prompt: '48 x 48', work: '(50 - 2)^2 = 2500 - 200 + 4', answer: '2304' },
      { prompt: '12 x 12', work: '10 x 10 + 2 x 10 + 2 x 10 + 4', answer: '144' },
    ],
    steps: [
      'Ends in 5? Multiply the front digits by (front + 1), then write 25.',
      'Near a round number? Expand as (a + b)^2 = a^2 + 2ab + b^2.',
      'Learn the squares 1-25 by heart - they power every root question.',
      'The units digit of a square can only be 0, 1, 4, 5, 6 or 9.',
    ],
  },
  {
    id: 'roots_basics',
    group: 'roots',
    icon: 'root',
    title: 'Square roots',
    minutes: 4,
    mode: 'square_roots',
    explanation:
      'A square root undoes a square: sqrt(144) asks "which number times itself gives 144?" Perfect squares up to 400 are worth memorising, and the units digit tells you a lot before you even start.',
    examples: [
      { prompt: 'sqrt(196)', work: '13 x 13 = 169, 14 x 14 = 196', answer: '14' },
      { prompt: 'sqrt(81)', work: '9 x 9 = 81', answer: '9' },
      { prompt: 'sqrt(361)', work: 'Ends in 1, so try 19: 19 x 19 = 361', answer: '19' },
    ],
    steps: [
      'Estimate between which two perfect squares the number sits.',
      'Use the units digit to guess the last digit of the root.',
      'Refine with one multiplication to confirm.',
      'For large numbers, split off pairs of digits from the right (long division method).',
    ],
  },
  {
    id: 'cubes_basics',
    group: 'cubes',
    icon: 'cube',
    title: 'Cubes and cube numbers',
    minutes: 4,
    mode: 'cubes',
    explanation:
      'A cube multiplies a number by itself twice: 6³ = 6 × 6 × 6. Knowing the cubes from 1 to 10 makes larger cubes and cube roots effortless.',
    examples: [
      { prompt: '6³', work: '6 × 6 = 36, 36 × 6 = 216', answer: '216' },
      { prompt: '11³', work: '121 × 11 = 1331', answer: '1331' },
      { prompt: '9³', work: '81 × 9 = 729', answer: '729' },
    ],
    steps: [
      'Memorise cubes 1-10 (1, 8, 27, 64, 125, 216, 343, 512, 729, 1000).',
      'First compute n², then multiply once more by n.',
      'For multiples of 10, cube the front digit and append three zeros.',
      'Negative bases cube to negative results: (-4)³ = -64.',
    ],
  },
  {
    id: 'cube_roots_basics',
    group: 'roots',
    icon: 'root',
    title: 'Cube roots in seconds',
    minutes: 4,
    mode: 'cube_roots',
    explanation:
      'Every cube between 1 and 1000 ends in a unique units digit (except 2↔8 and 3↔7 swap). That means you can read off any exact cube root of a 4- to 6-digit number in two steps.',
    examples: [
      { prompt: '∛729', work: 'Ends in 9, and 9³ = 729', answer: '9' },
      { prompt: '∛1728', work: 'Ends in 8 → units 2; 1³ = 1 → tens 1', answer: '12' },
      { prompt: '∛4913', work: 'Ends in 3 → units 7; 1³ ≤ 4 < 2³ → tens 1', answer: '17' },
    ],
    steps: [
      'Look at the last digit: 2↔8 and 3↔7 swap; 0, 1, 4, 5, 6, 9 stay the same.',
      'Drop the last three digits of the number.',
      'Find the largest cube ≤ the remaining front digits to get the tens digit.',
      'Combine tens and units digits and verify by cubing.',
    ],
  },
  {
    id: 'exponents',
    group: 'exponents',
    icon: 'power',
    title: 'Working with exponents',
    minutes: 4,
    mode: 'exponents',
    explanation:
      'An exponent counts how many times the base is used as a factor. Powers of 2 and 10 appear everywhere: 2^10 = 1024 and 10^4 = 10000 (just a 1 with four zeros).',
    examples: [
      { prompt: '2^5 x 2^3', work: 'Same base: add the exponents, 2^8', answer: '256' },
      { prompt: '3^4', work: '3 x 3 x 3 x 3 = 9 x 9', answer: '81' },
      { prompt: '5^2 x 4', work: '25 x 4 = 100', answer: '100' },
    ],
    steps: [
      'Same base multiplied: add exponents (2^3 x 2^4 = 2^7).',
      'Same base divided: subtract exponents (2^7 / 2^3 = 2^4).',
      'Power of a power: multiply exponents ((2^3)^2 = 2^6).',
      'Anything to the power 0 equals 1.',
    ],
  },
  {
    id: 'percentages',
    group: 'percentages',
    icon: 'percent',
    title: 'Percentage shortcuts',
    minutes: 4,
    mode: 'percentages',
    explanation:
      'Percent means "per hundred", so every percentage is a fraction over 100. Learn four anchors - 50%, 25%, 10% and 1% - and you can build any percentage from them.',
    examples: [
      { prompt: '35% of 240', work: '10% = 24, so 30% = 72 and 5% = 12; 72 + 12', answer: '84' },
      { prompt: '15% of 80', work: '10% = 8, 5% = 4, total 8 + 4', answer: '12' },
      { prompt: '20% of 150', work: 'Double 10% (which is 15)', answer: '30' },
    ],
    steps: [
      'Find 10% by moving the decimal one place left.',
      'Build 5% (half of 10%), 1% (tenth of 10%) and 50% (half).',
      'Combine anchors: 35% = 30% + 5%.',
      'For "percent increase", find the difference then divide by the original.',
    ],
  },
  {
    id: 'fractions',
    group: 'fractions',
    icon: 'fraction',
    title: 'Fractions and decimals',
    minutes: 4,
    mode: 'fractions',
    explanation:
      'Fractions and decimals are two names for the same number. Dividing the top by the bottom converts a fraction to a decimal, and a few fractions appear so often that they are worth recognising on sight.',
    examples: [
      { prompt: '3/4 as a decimal', work: '3 divided by 4 = 0.75', answer: '0.75' },
      { prompt: '0.375 as a fraction', work: '375/1000, divide both by 125', answer: '3/8' },
      { prompt: '7/8 as a decimal', work: '1 - 1/8 = 1 - 0.125', answer: '0.875' },
    ],
    steps: [
      'Memorise: 1/2 = 0.5, 1/4 = 0.25, 1/8 = 0.125, 1/5 = 0.2, 1/3 = 0.333...',
      'To add fractions, find a common denominator first.',
      'To compare, convert both to decimals or share the denominator.',
      'Simplify by dividing top and bottom by their greatest common divisor.',
    ],
  },
  {
    id: 'negatives',
    group: 'methods',
    icon: 'minus',
    title: 'Adding and subtracting negatives',
    minutes: 3,
    mode: 'subtraction',
    explanation:
      'A negative sign is an instruction, not a decoration. "Subtract a negative" is addition, and adding a negative is subtraction - once you read the sentence out loud, the sign takes care of itself.',
    examples: [
      { prompt: '12 - (-5)', work: 'Subtracting a negative is adding', answer: '17' },
      { prompt: '-8 + 13', work: 'Start at -8 and move 13 up the number line', answer: '5' },
      { prompt: '-6 - 9', work: 'Moving further down from -6', answer: '-15' },
    ],
    steps: [
      'Rewrite "subtract a negative" as "add".',
      'On the number line, right is positive and left is negative.',
      'Different signs: keep the larger magnitude, subtract the smaller, keep its sign.',
      'Same signs: add magnitudes and keep the common sign.',
    ],
  },
  {
    id: 'missing_numbers',
    group: 'methods',
    icon: 'question',
    title: 'Finding missing numbers',
    minutes: 4,
    mode: 'missing',
    explanation:
      'Every equation is a balanced scale. To find the missing number, do the inverse operation on both sides - addition undoes subtraction, and multiplication undoes division.',
    examples: [
      { prompt: 'x + 7 = 21', work: 'Subtract 7 from both sides', answer: 'x = 14' },
      { prompt: '5x = 45', work: 'Divide both sides by 5', answer: 'x = 9' },
      { prompt: 'x / 6 + 2 = 10', work: 'Subtract 2 (=8), then multiply by 6', answer: 'x = 48' },
    ],
    steps: [
      'Identify what operation wraps the missing number.',
      'Apply the inverse operation to both sides.',
      'Repeat until the number stands alone.',
      'Substitute your answer back into the original equation to verify.',
    ],
  },
  {
    id: 'running_total',
    group: 'tricks',
    icon: 'brain',
    title: 'The running total trick',
    minutes: 4,
    mode: 'memory_running',
    explanation:
      'Instead of holding every number in your head, keep one live total. Add each new number as it arrives and only the total needs remembering - this is exactly how cashiers count change.',
    examples: [
      { prompt: '8 + 5 + 7', work: '8 -> 13 -> 20', answer: '20' },
      { prompt: '50 - 13 + 7', work: '50 -> 37 -> 44', answer: '44' },
      { prompt: '10 + 10 + 10 + 5', work: 'Groups of ten: 30 -> 35', answer: '35' },
    ],
    steps: [
      'Start from zero (or the first number).',
      'Apply each number immediately - never store the whole list.',
      'Group tens and fives to keep the total round.',
      'At the end, state the total out loud before moving on.',
    ],
  },
  {
    id: 'compare_order',
    group: 'methods',
    icon: 'compare',
    title: 'Comparing and ordering',
    minutes: 3,
    mode: 'compare',
    explanation:
      'To compare numbers, line them up by place value and look left to right. With fractions, make the denominators match (or convert to decimals) before deciding which is bigger.',
    examples: [
      { prompt: '0.7 vs 0.65', work: 'Same units, 7 tenths beats 6 tenths', answer: '0.7 > 0.65' },
      { prompt: '3/5 vs 5/8', work: '3/5 = 0.60 and 5/8 = 0.625', answer: '5/8 is bigger' },
      { prompt: '-4 vs -9', work: 'On the number line -4 is to the right', answer: '-4 > -9' },
    ],
    steps: [
      'Line up digits by place value and compare from the left.',
      'Different lengths? More digits usually means bigger (ignore the sign first).',
      'Fractions: convert to a common denominator or to decimals.',
      'Negatives flip the rule: larger magnitude means smaller value.',
    ],
  },
  {
    id: 'shortcut_mul_powers',
    group: 'tricks',
    icon: 'multiply',
    title: 'Multiply by 5, 9, 11, 25, 50, 99 & 125',
    minutes: 5,
    mode: 'multiplication',
    explanation:
      'Replace awkward multipliers with base-10 powers: x5 = x10/2, x25 = x100/4, x50 = x100/2, x125 = x1000/8. For x9 use x10 - n, for x99 use x100 - n, and for x11 add adjacent digits from right to left with carry.',
    examples: [
      { prompt: '48 x 25', work: '48 / 4 = 12, append two zeros', answer: '1200' },
      { prompt: '64 x 125', work: '64 / 8 = 8, append three zeros', answer: '8000' },
      { prompt: '57 x 99', work: '5700 - 57', answer: '5643' },
    ],
    steps: [
      'For x5 or x50: divide by 2 and multiply by 10 or 100.',
      'For x25 or x125: divide by 4 or 8 and multiply by 100 or 1000.',
      'For x9 or x99: multiply by 10 or 100, then subtract the original number.',
      'For x11 on AB: write A, (A+B), B (carrying 1 if A+B >= 10).',
    ],
    practice: [
      { prompt: '36 x 25', choices: ['850', '900', '925', '960'], answerIndex: 1 },
      { prompt: '42 x 99', choices: ['4148', '4158', '4168', '4258'], answerIndex: 1 },
      { prompt: '48 x 125', choices: ['5600', '6000', '6200', '6400'], answerIndex: 1 },
    ],
  },
  {
    id: 'shortcut_square_ending_5',
    group: 'squares',
    icon: 'square',
    title: 'Squaring numbers ending in 5',
    minutes: 3,
    mode: 'squares',
    explanation:
      'Every square ending in 5 ends with 25. Take the prefix N before the 5, multiply N by (N + 1), and attach 25 on the right. It works cleanly for 2-digit and 3-digit numbers alike.',
    examples: [
      { prompt: '35^2', work: '3 x 4 = 12, then attach 25', answer: '1225' },
      { prompt: '85^2', work: '8 x 9 = 72, then attach 25', answer: '7225' },
      { prompt: '115^2', work: '11 x 12 = 132, then attach 25', answer: '13225' },
    ],
    steps: [
      'Drop the final 5 to get the leading prefix N.',
      'Compute N x (N + 1).',
      'Append 25 directly to that product.',
      'Sanity check: 35^2 sits smoothly between 30^2 (900) and 40^2 (1600).',
    ],
    practice: [
      { prompt: '65^2', choices: ['4125', '4225', '4325', '4525'], answerIndex: 1 },
      { prompt: '95^2', choices: ['8925', '9025', '9125', '9525'], answerIndex: 1 },
      { prompt: '105^2', choices: ['10525', '11025', '11225', '11525'], answerIndex: 1 },
    ],
  },
  {
    id: 'shortcut_square_near_50_100',
    group: 'squares',
    icon: 'square',
    title: 'Squaring numbers near 50 and 100',
    minutes: 4,
    mode: 'squares',
    explanation:
      'Near 50, compare distance d = n - 50: the front two digits are (25 + d) and the last two digits are d^2. Near 100, compare d = n - 100: the front is (n + d) and the last two digits are d^2.',
    examples: [
      { prompt: '46^2', work: 'd = -4: 25 - 4 = 21, (-4)^2 = 16', answer: '2116' },
      { prompt: '57^2', work: 'd = +7: 25 + 7 = 32, 7^2 = 49', answer: '3249' },
      { prompt: '94^2', work: 'd = -6: 94 - 6 = 88, 6^2 = 36', answer: '8836' },
    ],
    steps: [
      'Near 50: find signed offset d = n - 50, compute 25 + d, and append two-digit d^2.',
      'Near 100: find signed offset d = n - 100, compute n + d, and append two-digit d^2.',
      'Pad d^2 with a leading zero if d^2 < 10 (for example 09).',
      'If d^2 >= 100, carry the hundreds digit left into the front block.',
    ],
    practice: [
      { prompt: '53^2', choices: ['2709', '2809', '2819', '2909'], answerIndex: 1 },
      { prompt: '97^2', choices: ['9309', '9409', '9419', '9509'], answerIndex: 1 },
      { prompt: '106^2', choices: ['11236', '11226', '11336', '10636'], answerIndex: 0 },
    ],
  },
  {
    id: 'shortcut_mul_near_100',
    group: 'tricks',
    icon: 'multiply',
    title: 'Multiplying numbers near 100',
    minutes: 4,
    mode: 'multiplication',
    explanation:
      'Use base 100 offsets d1 = a - 100 and d2 = b - 100. Add diagonally (a + d2) for the hundreds part, then add the product d1 x d2. It handles numbers just below or just above 100 in seconds.',
    examples: [
      { prompt: '97 x 94', work: 'd1=-3, d2=-6 -> (97-6)=91, (-3)(-6)=18', answer: '9118' },
      { prompt: '104 x 107', work: 'd1=+4, d2=+7 -> (104+7)=111, 4x7=28', answer: '11128' },
      { prompt: '96 x 103', work: '(96+3)=99 -> 9900 + (-4)(3) = 9900 - 12', answer: '9888' },
    ],
    steps: [
      'Write signed distances from 100: d1 = a - 100 and d2 = b - 100.',
      'Add crosswise: front = a + d2 (same as b + d1).',
      'Compute tail = d1 x d2.',
      'Calculate front x 100 + tail.',
    ],
    practice: [
      { prompt: '98 x 93', choices: ['9014', '9114', '9124', '9214'], answerIndex: 1 },
      { prompt: '102 x 109', choices: ['11118', '11108', '11218', '11018'], answerIndex: 0 },
      { prompt: '95 x 102', choices: ['9680', '9690', '9710', '9790'], answerIndex: 1 },
    ],
  },
  {
    id: 'shortcut_fast_percent',
    group: 'percentages',
    icon: 'percent',
    title: 'Fast percentage calculations',
    minutes: 4,
    mode: 'percentages',
    explanation:
      'Build any percentage from 10%, 5%, 1%, or a benchmark fraction (12.5% = 1/8, 37.5% = 3/8, 66.7% = 2/3). You can also swap terms freely because a% of b always equals b% of a.',
    examples: [
      { prompt: '15% of 240', work: '10% = 24, half is 12 -> 24 + 12', answer: '36' },
      { prompt: '12.5% of 96', work: '12.5% = 1/8 -> 96 / 8', answer: '12' },
      { prompt: '28% of 50', work: 'Swap to 50% of 28 = half of 28', answer: '14' },
    ],
    steps: [
      'Split complex percents into 10%, 5%, and 1% pieces.',
      'Convert multiples of 12.5%, 16.67%, 20%, or 25% directly to fractions.',
      'If the base looks friendlier as a percent, swap a% of b to b% of a.',
      'Check magnitude: 50% is half, 10% moves the decimal left one place.',
    ],
    practice: [
      { prompt: '18% of 50', choices: ['8', '9', '10', '18'], answerIndex: 1 },
      { prompt: '37.5% of 64', choices: ['20', '22', '24', '28'], answerIndex: 2 },
      { prompt: '15% of 160', choices: ['22', '24', '26', '28'], answerIndex: 1 },
    ],
  },
  {
    id: 'shortcut_successive_percent',
    group: 'percentages',
    icon: 'percent',
    title: 'Successive percentage changes',
    minutes: 4,
    mode: 'percentages',
    explanation:
      'Two consecutive percentage changes of +a% and +b% do not simply add to a + b. The net change formula is Net% = a + b + (a x b) / 100, using negative signs for decreases.',
    examples: [
      { prompt: '+10% then +20%', work: '10 + 20 + (10 x 20)/100 = 30 + 2', answer: '+32%' },
      { prompt: '+20% then -20%', work: '20 - 20 + (20 x -20)/100 = 0 - 4', answer: '-4%' },
      { prompt: '-10% then -10%', work: '-10 - 10 + (-10 x -10)/100 = -20 + 1', answer: '-19%' },
    ],
    steps: [
      'Assign + for increases and - for decreases.',
      'Add the two percentages: a + b.',
      'Compute (a x b) / 100 and keep track of its sign.',
      'Add both terms to get the exact combined percentage change.',
    ],
    practice: [
      { prompt: '+10% then +10%', choices: ['+20%', '+21%', '+22%', '+19%'], answerIndex: 1 },
      { prompt: '+25% then -20%', choices: ['0%', '+5%', '-5%', '+4%'], answerIndex: 0 },
      { prompt: '-20% then -20%', choices: ['-40%', '-36%', '-32%', '-38%'], answerIndex: 1 },
    ],
  },
  {
    id: 'shortcut_fraction_compare',
    group: 'fractions',
    icon: 'compare',
    title: 'Fraction comparison',
    minutes: 4,
    mode: 'fractions',
    explanation:
      'Never waste time finding full LCMs when comparing two fractions. Cross-multiply upward (a/b vs c/d -> compare a*d against b*c), or test each fraction against 1/2 or its gap to 1.',
    examples: [
      { prompt: '5/8 vs 7/11', work: 'Cross-multiply: 5x11 = 55 vs 7x8 = 56', answer: '7/11 is larger' },
      { prompt: '7/8 vs 8/9', work: 'Gap to 1: 1/8 > 1/9, so 8/9 is closer to 1', answer: '8/9 is larger' },
      { prompt: '4/9 vs 5/9', work: 'Same denominator: bigger numerator wins', answer: '5/9 is larger' },
    ],
    steps: [
      'First check against 1/2: if one is above 1/2 and one below, done immediately.',
      'For proper fractions one step from 1 (like 7/8 vs 9/10), larger denominator is closer to 1.',
      'Otherwise cross-multiply: compare (left numerator x right denominator) vs (right numerator x left denominator).',
      'Equal cross-products mean the fractions are equivalent.',
    ],
    practice: [
      { prompt: 'Which is larger: 4/7 or 5/9?', choices: ['4/7', '5/9', 'Equal', 'Cannot tell'], answerIndex: 0 },
      { prompt: 'Which is larger: 11/12 or 9/10?', choices: ['9/10', '11/12', 'Equal', '1/2'], answerIndex: 1 },
      { prompt: 'Compare 3/8 and 2/5', choices: ['3/8 > 2/5', '2/5 > 3/8', '3/8 = 2/5', 'Both > 1/2'], answerIndex: 1 },
    ],
  },
  {
    id: 'shortcut_fast_ratio',
    group: 'methods',
    icon: 'compare',
    title: 'Fast ratio calculations',
    minutes: 4,
    mode: 'division',
    explanation:
      'Ratios are parts of a whole. Add the ratio parts to find total shares, divide the amount by total shares to get 1 unit, and multiply by each part.',
    examples: [
      { prompt: 'Split 120 in 2:3', work: 'Total parts = 5 -> 1 part = 24 -> 48 and 72', answer: '48 : 72' },
      { prompt: '3:5 = ?:40', work: 'Scale factor 40 / 5 = 8 -> 3 x 8', answer: '24' },
      { prompt: 'Ratio 18:24 simplified', work: 'Divide both by GCD 6', answer: '3 : 4' },
    ],
    steps: [
      'Sum all terms in the ratio to get the total number of equal parts.',
      'Divide the total quantity by the sum of parts to find one share.',
      'Multiply each ratio number by that single-share value.',
      'Verify that the resulting pieces add back to the original total.',
    ],
    practice: [
      { prompt: 'Split 140 in ratio 3:4', choices: ['50 & 90', '60 & 80', '55 & 85', '70 & 70'], answerIndex: 1 },
      { prompt: 'If 4:7 = 20:x, find x', choices: ['28', '32', '35', '42'], answerIndex: 2 },
      { prompt: 'Simplify 45:60', choices: ['3:4', '4:5', '5:6', '9:12'], answerIndex: 0 },
    ],
  },
  {
    id: 'shortcut_approximation',
    group: 'tricks',
    icon: 'sparkle',
    title: 'Approximation techniques',
    minutes: 4,
    mode: 'mixed',
    explanation:
      'Speed comes from rounding to clean numbers while tracking the small error direction. In products, round one factor up and the other down slightly to cancel error naturally.',
    examples: [
      { prompt: '19.8 x 5.1', work: 'Round to 20 x 5 = 100 (exact 100.98)', answer: '~101' },
      { prompt: '49.2% of 798', work: 'Close to 50% of 800 = 400', answer: '~393' },
      { prompt: 'sqrt(52)', work: 'Just above sqrt(49) = 7 -> 7 + 3/14', answer: '~7.21' },
    ],
    steps: [
      'Round numbers to nearest easy 10s, 100s, or clean fractions.',
      'Track whether rounding pushed the estimate slightly high or low.',
      'In multiplication, balance rounding up on one term by nudging the other down.',
      'For square roots, interpolate: sqrt(s + r) ~ sqrt(s) + r / (2 x sqrt(s)).',
    ],
    practice: [
      { prompt: 'Closest to 24.9% of 398?', choices: ['80', '90', '100', '110'], answerIndex: 2 },
      { prompt: 'Closest to 39.8 x 25.1?', choices: ['900', '1000', '1100', '1200'], answerIndex: 1 },
      { prompt: 'Closest to sqrt(83)?', choices: ['8.8', '9.1', '9.6', '9.9'], answerIndex: 1 },
    ],
  },
  {
    id: 'shortcut_division',
    group: 'methods',
    icon: 'divide',
    title: 'Division shortcuts',
    minutes: 4,
    mode: 'division',
    explanation:
      'Dividing by 5, 25, or 125 is faster as multiplication: /5 = x2/10, /25 = x4/100, /125 = x8/1000. For /4 or /8, just halve repeatedly instead of long division.',
    examples: [
      { prompt: '235 / 5', work: 'Double 235 = 470, divide by 10', answer: '47' },
      { prompt: '650 / 25', work: '650 x 4 = 2600, divide by 100', answer: '26' },
      { prompt: '192 / 8', work: 'Halve three times: 96 -> 48 -> 24', answer: '24' },
    ],
    steps: [
      'Dividing by 5: double the number and shift decimal left 1 place.',
      'Dividing by 25: multiply by 4 and shift decimal left 2 places.',
      'Dividing by 125: multiply by 8 and shift decimal left 3 places.',
      'Dividing by 4 or 8: cut in half two or three times in a row.',
    ],
    practice: [
      { prompt: '340 / 5', choices: ['64', '66', '68', '72'], answerIndex: 2 },
      { prompt: '450 / 25', choices: ['16', '18', '20', '22'], answerIndex: 1 },
      { prompt: '168 / 8', choices: ['19', '21', '22', '24'], answerIndex: 1 },
    ],
  },
  {
    id: 'shortcut_vedic',
    group: 'tricks',
    icon: 'bolt',
    title: 'Vedic mathematics techniques',
    minutes: 5,
    mode: 'multiplication',
    explanation:
      'Two classic Vedic sutras transform speed: Urdhva-Tiryagbhyam (Vertically & Crosswise) multiplies any two 2-digit numbers in one line, and Nikhilam ("All from 9, last from 10") subtracts instantly from powers of 10.',
    examples: [
      { prompt: '23 x 14 (Crosswise)', work: 'Units 3x4=12 (2,c1); Cross 2x4+3x1+1=12 (2,c1); Tens 2x1+1=3', answer: '322' },
      { prompt: '1000 - 463 (Nikhilam)', work: '9-4=5, 9-6=3, 10-3=7', answer: '537' },
      { prompt: '32 x 21 (Crosswise)', work: 'Units 2; Cross 3+4=7; Tens 6', answer: '672' },
    ],
    steps: [
      'Crosswise AB x CD: multiply right digits (B x D) for units.',
      'Cross-add (A x D) + (B x C) + carry for tens digit.',
      'Multiply left digits (A x C) + carry for hundreds block.',
      'For 10^k - N: subtract every digit from 9 except the last non-zero digit from 10.',
    ],
    practice: [
      { prompt: '1000 - 378', choices: ['622', '632', '722', '623'], answerIndex: 0 },
      { prompt: '31 x 24', choices: ['734', '744', '754', '764'], answerIndex: 1 },
      { prompt: '10000 - 6245', choices: ['3755', '3855', '3745', '4755'], answerIndex: 0 },
    ],
  },
  {
    id: 'shortcut_decomposition',
    group: 'methods',
    icon: 'sparkle',
    title: 'Smart calculation via decomposition',
    minutes: 4,
    mode: 'mixed',
    explanation:
      'Number decomposition splits awkward numbers into friendly pieces using a x (b + c) or a x (b - c), and pairs complementary numbers that add up to multiples of 10 or 100.',
    examples: [
      { prompt: '47 x 18', work: '47 x (20 - 2) = 940 - 94', answer: '846' },
      { prompt: '38 + 67 + 62', work: 'Pair 38 + 62 = 100, then + 67', answer: '167' },
      { prompt: '29 x 15', work: '30 x 15 - 15 = 450 - 15', answer: '435' },
    ],
    steps: [
      'Look for pairs whose units digits sum to 10 when adding several terms.',
      'Split factors near multiples of 10 or 100 (19 = 20 - 1, 98 = 100 - 2).',
      'Break two-digit products into tens + ones: 64 x 7 = 420 + 28.',
      'Apply left-to-right arithmetic so intermediate totals stay in working memory.',
    ],
    practice: [
      { prompt: '39 x 14', choices: ['536', '546', '556', '566'], answerIndex: 1 },
      { prompt: '46 + 89 + 54', choices: ['179', '189', '199', '188'], answerIndex: 1 },
      { prompt: '63 x 19', choices: ['1187', '1197', '1207', '1217'], answerIndex: 1 },
    ],
  },
];

export const LESSON_INDEX: Record<string, Lesson> = Object.fromEntries(
  LESSONS.map((lesson) => [lesson.id, lesson]),
);
