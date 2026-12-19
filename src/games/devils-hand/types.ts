export type PlayerId = 0 | 1;

export type Suit = 'S' | 'H' | 'D' | 'C';
export type Rank =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K';

export interface Card {
  rank: Rank;
  suit: Suit;
}

/** digital = the app holds each hand. physical = real decks, the app runs everything else. */
export type CardMode = 'digital' | 'physical';
/** coin = a tied bid is settled by a coin flip. nobody = a tied bid means no action (TV rule). */
export type TieRule = 'coin' | 'nobody';

export interface Settings {
  mode: CardMode;
  /** Seconds per blind bid. 0 = no timer. */
  bidSeconds: number;
  tieRule: TieRule;
}

export interface Player {
  name: string;
  tokens: number;
  /** Digital mode only: the 8 locked cards, positions 1..8 left to right. */
  hand: Card[];
}

export type QuestionId =
  | 'sum3'
  | 'suitSum'
  | 'letterSum'
  | 'numberSum'
  | 'letterCount'
  | 'numberCount'
  | 'rankCount'
  | 'suitPositions'
  | 'duplicatePositions'
  | 'consecutivePositions'
  | 'extremes';

export interface QuestionParams {
  /** 1-based positions. */
  positions?: number[];
  suit?: Suit;
  rank?: Rank;
}

export type Answer =
  | { kind: 'number'; value: number }
  | { kind: 'positions'; positions: number[] }
  | { kind: 'extremes'; max: number[]; min: number[] };

export interface IntelEntry {
  id: number;
  round: number;
  asker: PlayerId;
  questionId: QuestionId;
  params: QuestionParams;
  answer: Answer;
}

export interface RoundRecord {
  round: number;
  bids: [number, number];
  tied: boolean;
  /** Who got to act (null = nobody). */
  priority: PlayerId | null;
  /** True when a coin flip decided priority. */
  coinFlip: boolean;
  action: 'question' | 'truth' | 'none';
  intel?: IntelEntry;
  guess?: Rank[];
  correct?: boolean;
}

export type Phase =
  | 'setup'
  | 'build'
  | 'bid'
  | 'bid-result'
  | 'coin'
  | 'action'
  | 'ask'
  | 'answer'
  | 'answer-result'
  | 'truth'
  | 'verify'
  | 'truth-result'
  | 'no-action'
  | 'final';

export type RankDraft = (Rank | null)[];

export interface GameState {
  phase: Phase;
  settings: Settings;
  players: [Player, Player];
  round: number;
  /** Whoever is privately holding the device in this phase. */
  actor: PlayerId;
  bids: [number | null, number | null];
  current: RoundRecord | null;
  pendingQuestion: { questionId: QuestionId; params: QuestionParams } | null;
  pendingGuess: Rank[] | null;
  lastIntel: IntelEntry | null;
  intel: IntelEntry[];
  drafts: [RankDraft, RankDraft];
  rounds: RoundRecord[];
  winner: PlayerId | null;
}

export type GameAction =
  | { type: 'START_GAME'; names: [string, string]; settings: Settings }
  | { type: 'LOCK_HAND'; player: PlayerId; hand: Card[] }
  | { type: 'LOCK_BID'; player: PlayerId; amount: number; coin: PlayerId }
  | { type: 'CONTINUE_FROM_RESULT' }
  | { type: 'COIN_DONE' }
  | { type: 'CHOOSE_ACTION'; action: 'question' | 'truth' }
  | { type: 'BACK_TO_ACTION' }
  | { type: 'ASK_QUESTION'; questionId: QuestionId; params: QuestionParams }
  | { type: 'SUBMIT_ANSWER'; answer: Answer }
  | { type: 'SUBMIT_GUESS'; ranks: Rank[] }
  | { type: 'VERIFY_GUESS'; correct: boolean }
  | { type: 'SET_DRAFT'; player: PlayerId; ranks: RankDraft }
  | { type: 'NEXT_ROUND' }
  | { type: 'PLAY_AGAIN' };
