import type { MinigameEngine } from '../../types';
import AuctionPlay from './AuctionPlay';

export const auctionEngine: MinigameEngine = {
  id: 'auction',
  title: 'Outbid',
  tagline: 'Highest bid takes it. The next bid is thrown away.',
  accent: '#E07A5F',
  glyph: '💰',
  manual: {
    premise:
      'Five lots, worth 3, 2, 2, 1 and 1 points, come up in a random order. Everyone starts with 100 coins and bids in secret.',
    howToPlay: [
      'Pass the iPad. Bid any whole number up to the coins you have left, including zero.',
      'The highest bid takes the lot and pays that bid.',
      'The next highest bid is thrown away — those players pay and get nothing. If several people made that same bid, all of them lose it.',
      'Every bid below that is returned.',
      'A tie for the highest bid is a coin flip for the lot, and everyone who tied still pays. The bid under them is still thrown away.',
      'You can see the next lot. Coins left are public. Coins left over at the end are worth nothing — only lots score.',
    ],
    scoring: [
      'You keep the points printed on every lot you win.',
      'Coins are only for bidding. They do not convert to points.',
    ],
  },
  Play: AuctionPlay,
};
