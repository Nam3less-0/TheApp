import type { MinigameEngine } from '../../types';
import SplitLinePlay from './SplitLinePlay';

export const splitLineEngine: MinigameEngine = {
  id: 'split-line',
  title: 'Split the Line',
  tagline: 'Two on two. No talking. Read your partner.',
  accent: '#6FA8DC',
  glyph: '⚔️',
  manual: {
    premise:
      'Five zones worth 1, 1, 2, 2 and 3. Teams of two, no talking. Each player secretly drops three tokens, then one random zone doubles.',
    howToPlay: [
      'NO TALKING \u2014 not to your partner, not to anyone. You have to guess the same plan.',
      'Each player secretly places exactly 3 tokens across the five zones. Pass the iPad; earlier drops stay hidden.',
      'A zone goes to whoever has more tokens on it. You only need one more than the other side, so piling all three on the 3 wins that zone and gives away the rest.',
      'After everyone locks in, one random zone becomes the Swing and is worth double. If that zone is tied and both teams are on it, a coin flip awards it. An empty swing scores nothing. Every other tie scores nothing.',
      'Best of three battles. Zone values reshuffle every battle.',
    ],
    scoring: [
      'Winning team: +4 each.',
      'Drawn series: +2 each.',
    ],
  },
  Play: SplitLinePlay,
};
