import type { Card, Rank, Suit } from './types';

export const HAND_SIZE = 8;

export const SUITS: Suit[] = ['S', 'H', 'D', 'C'];

export const SUIT_SYMBOL: Record<Suit, string> = {
  S: '\u2660',
  H: '\u2665',
  D: '\u2666',
  C: '\u2663',
};

export const SUIT_NAME: Record<Suit, string> = {
  S: 'Spades',
  H: 'Hearts',
  D: 'Diamonds',
  C: 'Clubs',
};

export function isRedSuit(suit: Suit): boolean {
  return suit === 'H' || suit === 'D';
}

export const RANKS: Rank[] = [
  'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K',
];

/** A=1, 2-10 face value, J=11, Q=12, K=13. */
export const RANK_VALUE: Record<Rank, number> = {
  A: 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
  '10': 10, J: 11, Q: 12, K: 13,
};

export function isLetterRank(rank: Rank): boolean {
  return rank === 'A' || rank === 'J' || rank === 'Q' || rank === 'K';
}

export function cardKey(card: Card): string {
  return `${card.rank}${card.suit}`;
}

export function cardLabel(card: Card): string {
  return `${card.rank}${SUIT_SYMBOL[card.suit]}`;
}

export interface HandCheck {
  /** Indices (0-based) of cards that break the same-suit ascending rule. */
  conflicts: number[];
  messages: string[];
}

/** Same-suit cards must climb strictly left to right. Different suits are unrestricted. */
export function validateHand(cards: Card[]): HandCheck {
  const bad = new Set<number>();
  const messages: string[] = [];
  for (let i = 0; i < cards.length; i += 1) {
    for (let j = i + 1; j < cards.length; j += 1) {
      const a = cards[i];
      const b = cards[j];
      if (a.suit === b.suit && RANK_VALUE[a.rank] >= RANK_VALUE[b.rank]) {
        bad.add(i);
        bad.add(j);
        const msg = `${cardLabel(b)} has to sit to the left of ${cardLabel(a)}`;
        if (!messages.includes(msg)) messages.push(msg);
      }
    }
  }
  return { conflicts: [...bad].sort((x, y) => x - y), messages };
}

/**
 * Keeps each suit's slots where they are but sorts the cards inside them ascending,
 * so the row becomes legal without changing which suit sits where.
 */
export function fixSuitOrder(cards: Card[]): Card[] {
  const out = [...cards];
  for (const suit of SUITS) {
    const slots: number[] = [];
    cards.forEach((c, i) => {
      if (c.suit === suit) slots.push(i);
    });
    const sorted = slots
      .map((i) => cards[i])
      .sort((a, b) => RANK_VALUE[a.rank] - RANK_VALUE[b.rank]);
    slots.forEach((slot, k) => {
      out[slot] = sorted[k];
    });
  }
  return out;
}

export function fullDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) for (const rank of RANKS) deck.push({ rank, suit });
  return deck;
}

export function randomHand(): Card[] {
  const deck = fullDeck();
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return fixSuitOrder(deck.slice(0, HAND_SIZE));
}

export function handRanks(hand: Card[]): Rank[] {
  return hand.map((c) => c.rank);
}
