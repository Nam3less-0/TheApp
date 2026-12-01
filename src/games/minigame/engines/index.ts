import type { MinigameEngine } from '../types';
import { cratesEngine } from './crates';
import { splitLineEngine } from './split-line';
import { ladderEngine } from './ladder';
import { auctionEngine } from './auction';

export const MINIGAMES: MinigameEngine[] = [cratesEngine, splitLineEngine, ladderEngine, auctionEngine];
