import type { MinigameEngine } from '../../types';
import LadderPlay from './LadderPlay';

export const ladderEngine: MinigameEngine = {
  id: 'ladder',
  title: 'The Ladder',
  tagline: 'Ten cards, ten prizes, no second chances.',
  accent: '#C9A44A',
  glyph: '🪜',
  manual: {
    premise:
      'Everyone holds the same hand: cards 1 through 10, plus a Joker. Ten prizes come out one at a time, worth between 1 and 5 points. Each round everyone secretly plays one card and the highest takes the prize.',
    howToPlay: [
      'Free-for-all \u2014 no teams, everyone plays for themselves.',
      'Each round, one prize is revealed. You can also see the next prize coming.',
      'Everyone plays one card in secret (pass the iPad round), then all four flip at once.',
      'Highest card takes the prize. Spent cards are gone permanently.',
      'If two or more players tie for the highest card, the prize burns and those cards are still spent. The card that wins is the highest one nobody else matched.',
      'The Joker beats every numbered card, but it stays LOCKED until every card above 5 is gone from your hand \u2014 so it\u2019s a comeback tool, not an opener.',
      'Two Jokers played in the same round cancel out and the prize is discarded.',
      'Every player\u2019s remaining cards are public \u2014 including whether their Joker is locked, armed, or spent.',
    ],
    scoring: [
      'Most prize points after 10 rounds: +5 (or +3 each if tied for first).',
      'Runner-up: +2.',
      'Third place: +1.',
    ],
  },
  Play: LadderPlay,
};
