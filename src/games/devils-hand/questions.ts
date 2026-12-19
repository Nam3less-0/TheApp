import { HAND_SIZE, RANK_VALUE, SUIT_SYMBOL, isLetterRank } from './cards';
import type { Answer, Card, QuestionId, QuestionParams } from './types';

export type QuestionGroup = 'Sum' | 'Count' | 'Position';
export type ParamKind = 'positions3' | 'suit' | 'rank' | null;
export type AnswerKind = 'number' | 'positions' | 'extremes';

export interface QuestionDef {
  id: QuestionId;
  group: QuestionGroup;
  title: string;
  blurb: string;
  param: ParamKind;
  answer: AnswerKind;
  /** Sanity range for a typed number answer (physical mode). */
  range?: [number, number];
}

/** The 11 official guiding questions: Sum (4), Count (3), Position (4). */
export const QUESTIONS: QuestionDef[] = [
  {
    id: 'sum3',
    group: 'Sum',
    title: '3-position sum',
    blurb: 'Pick any 3 positions. What do those cards add up to?',
    param: 'positions3',
    answer: 'number',
    range: [3, 39],
  },
  {
    id: 'suitSum',
    group: 'Sum',
    title: 'Suit sum',
    blurb: 'Pick a suit. What do all cards of that suit add up to?',
    param: 'suit',
    answer: 'number',
    range: [0, 76],
  },
  {
    id: 'letterSum',
    group: 'Sum',
    title: 'Letter card sum',
    blurb: 'Total of every A, J, Q and K in the hand (A=1, J=11, Q=12, K=13).',
    param: null,
    answer: 'number',
    range: [0, 100],
  },
  {
    id: 'numberSum',
    group: 'Sum',
    title: 'Number card sum',
    blurb: 'Total of every 2\u201310 in the hand.',
    param: null,
    answer: 'number',
    range: [0, 76],
  },
  {
    id: 'letterCount',
    group: 'Count',
    title: 'Letter card count',
    blurb: 'How many A, J, Q or K are in the hand?',
    param: null,
    answer: 'number',
    range: [0, HAND_SIZE],
  },
  {
    id: 'numberCount',
    group: 'Count',
    title: 'Number card count',
    blurb: 'How many 2\u201310 cards are in the hand?',
    param: null,
    answer: 'number',
    range: [0, HAND_SIZE],
  },
  {
    id: 'rankCount',
    group: 'Count',
    title: 'Specific rank count',
    blurb: 'Pick a rank. How many cards of that rank are in the hand?',
    param: 'rank',
    answer: 'number',
    range: [0, 4],
  },
  {
    id: 'suitPositions',
    group: 'Position',
    title: 'Suit positions',
    blurb: 'Pick a suit. At which positions are cards of that suit?',
    param: 'suit',
    answer: 'positions',
  },
  {
    id: 'duplicatePositions',
    group: 'Position',
    title: 'Duplicate rank positions',
    blurb: 'Which positions hold cards that share a rank with another card?',
    param: null,
    answer: 'positions',
  },
  {
    id: 'consecutivePositions',
    group: 'Position',
    title: 'Consecutive rank positions',
    blurb: 'Which positions hold cards whose rank is one away from another card in the hand? (A links to 2; K does not wrap to A.)',
    param: null,
    answer: 'positions',
  },
  {
    id: 'extremes',
    group: 'Position',
    title: 'Highest & lowest positions',
    blurb: 'Where are the highest and the lowest cards? Ties return every tied position.',
    param: null,
    answer: 'extremes',
  },
];

export const QUESTION_GROUPS: QuestionGroup[] = ['Sum', 'Count', 'Position'];

export function getQuestion(id: QuestionId): QuestionDef {
  const def = QUESTIONS.find((q) => q.id === id);
  if (!def) throw new Error(`Unknown question ${id}`);
  return def;
}

function positionsWhere(hand: Card[], test: (card: Card, index: number) => boolean): number[] {
  const out: number[] = [];
  hand.forEach((card, i) => {
    if (test(card, i)) out.push(i + 1);
  });
  return out;
}

const value = (c: Card) => RANK_VALUE[c.rank];
const total = (cards: Card[]) => cards.reduce((sum, c) => sum + value(c), 0);

/** Computes the truthful answer for a hand (digital mode). */
export function answerQuestion(
  hand: Card[],
  id: QuestionId,
  params: QuestionParams,
): Answer {
  switch (id) {
    case 'sum3': {
      const picks = params.positions ?? [];
      return {
        kind: 'number',
        value: total(picks.map((p) => hand[p - 1]).filter(Boolean)),
      };
    }
    case 'suitSum':
      return { kind: 'number', value: total(hand.filter((c) => c.suit === params.suit)) };
    case 'letterSum':
      return { kind: 'number', value: total(hand.filter((c) => isLetterRank(c.rank))) };
    case 'numberSum':
      return { kind: 'number', value: total(hand.filter((c) => !isLetterRank(c.rank))) };
    case 'letterCount':
      return { kind: 'number', value: hand.filter((c) => isLetterRank(c.rank)).length };
    case 'numberCount':
      return { kind: 'number', value: hand.filter((c) => !isLetterRank(c.rank)).length };
    case 'rankCount':
      return { kind: 'number', value: hand.filter((c) => c.rank === params.rank).length };
    case 'suitPositions':
      return { kind: 'positions', positions: positionsWhere(hand, (c) => c.suit === params.suit) };
    case 'duplicatePositions':
      return {
        kind: 'positions',
        positions: positionsWhere(hand, (c) => hand.filter((o) => o.rank === c.rank).length > 1),
      };
    case 'consecutivePositions': {
      const values = new Set(hand.map(value));
      return {
        kind: 'positions',
        positions: positionsWhere(hand, (c) => values.has(value(c) - 1) || values.has(value(c) + 1)),
      };
    }
    case 'extremes': {
      const vals = hand.map(value);
      const hi = Math.max(...vals);
      const lo = Math.min(...vals);
      return {
        kind: 'extremes',
        max: positionsWhere(hand, (c) => value(c) === hi),
        min: positionsWhere(hand, (c) => value(c) === lo),
      };
    }
    default:
      return { kind: 'number', value: 0 };
  }
}

const list = (positions: number[]) => positions.join(', ');

/** Short human description of the exact question that was asked. */
export function describeQuestion(id: QuestionId, params: QuestionParams): string {
  const suit = params.suit ? SUIT_SYMBOL[params.suit] : '?';
  switch (id) {
    case 'sum3':
      return `Sum of positions ${list(params.positions ?? [])}`;
    case 'suitSum':
      return `Sum of all ${suit} cards`;
    case 'letterSum':
      return 'Sum of letter cards (A J Q K)';
    case 'numberSum':
      return 'Sum of number cards (2\u201310)';
    case 'letterCount':
      return 'How many letter cards?';
    case 'numberCount':
      return 'How many number cards?';
    case 'rankCount':
      return `How many cards of rank ${params.rank ?? '?'}?`;
    case 'suitPositions':
      return `Where are the ${suit} cards?`;
    case 'duplicatePositions':
      return 'Which positions share a rank?';
    case 'consecutivePositions':
      return 'Which positions have consecutive ranks?';
    case 'extremes':
      return 'Where are the highest & lowest cards?';
    default:
      return id;
  }
}

export function formatAnswer(answer: Answer): string {
  switch (answer.kind) {
    case 'number':
      return String(answer.value);
    case 'positions':
      return answer.positions.length === 0 ? 'None' : `Positions ${list(answer.positions)}`;
    case 'extremes':
      return `Highest: ${list(answer.max)} \u00b7 Lowest: ${list(answer.min)}`;
    default:
      return '';
  }
}
