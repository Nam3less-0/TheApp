import { handRanks } from './cards';
import { answerQuestion } from './questions';
import type {
  GameAction,
  GameState,
  IntelEntry,
  Player,
  PlayerId,
  Rank,
  RoundRecord,
  Settings,
} from './types';

export const START_TOKENS = 10;
export const REFILL_TOKENS = 2;
export const RED_LIGHT_AT = 5;
export const DEFAULT_BID_SECONDS = 30;

export const DEFAULT_SETTINGS: Settings = {
  mode: 'digital',
  bidSeconds: DEFAULT_BID_SECONDS,
  tieRule: 'coin',
};

export function otherPlayer(id: PlayerId): PlayerId {
  return id === 0 ? 1 : 0;
}

export function isRedLight(tokens: number): boolean {
  return tokens <= RED_LIGHT_AT;
}

const emptyDraft = () => Array<Rank | null>(8).fill(null);

function freshPlayer(name: string): Player {
  return { name, tokens: START_TOKENS, hand: [] };
}

export const initialState: GameState = {
  phase: 'setup',
  settings: DEFAULT_SETTINGS,
  players: [freshPlayer('Belford'), freshPlayer('Joshua')],
  round: 1,
  actor: 0,
  bids: [null, null],
  current: null,
  pendingQuestion: null,
  pendingGuess: null,
  lastIntel: null,
  intel: [],
  drafts: [emptyDraft(), emptyDraft()],
  rounds: [],
  winner: null,
};

function priorityOf(state: GameState): PlayerId {
  const p = state.current?.priority;
  if (p === null || p === undefined) throw new Error('No priority player');
  return p;
}

function withTokens(players: GameState['players'], index: PlayerId, tokens: number): GameState['players'] {
  const next: GameState['players'] = [players[0], players[1]];
  next[index] = { ...players[index], tokens };
  return next;
}

function logIntel(state: GameState, asker: PlayerId, entry: Omit<IntelEntry, 'id' | 'round' | 'asker'>) {
  const intelEntry: IntelEntry = {
    id: state.intel.length + 1,
    round: state.round,
    asker,
    ...entry,
  };
  return intelEntry;
}

function finishRound(state: GameState, patch: Partial<RoundRecord>): RoundRecord {
  if (!state.current) throw new Error('No round in progress');
  return { ...state.current, ...patch };
}

export function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME': {
      return {
        ...initialState,
        settings: action.settings,
        players: [freshPlayer(action.names[0]), freshPlayer(action.names[1])],
        phase: action.settings.mode === 'digital' ? 'build' : 'bid',
        drafts: [emptyDraft(), emptyDraft()],
      };
    }

    case 'LOCK_HAND': {
      const players: GameState['players'] = [state.players[0], state.players[1]];
      players[action.player] = { ...players[action.player], hand: action.hand };
      if (action.player === 0) return { ...state, players, actor: 1 };
      return { ...state, players, actor: 0, phase: 'bid' };
    }

    case 'LOCK_BID': {
      const have = state.players[action.player].tokens;
      const amount = Math.max(0, Math.min(have, Math.floor(action.amount)));
      const bids: GameState['bids'] = [state.bids[0], state.bids[1]];
      bids[action.player] = amount;

      if (action.player === 0) return { ...state, bids, actor: 1 };

      const b0 = bids[0] ?? 0;
      const b1 = bids[1] ?? 0;
      const tied = b0 === b1;
      const coinFlip = tied && state.settings.tieRule === 'coin';
      let priority: PlayerId | null;
      if (!tied) priority = b0 > b1 ? 0 : 1;
      else priority = coinFlip ? action.coin : null;

      // Every wagered token is spent, win or lose.
      let players = withTokens(state.players, 0, state.players[0].tokens - b0);
      players = withTokens(players, 1, players[1].tokens - b1);

      const current: RoundRecord = {
        round: state.round,
        bids: [b0, b1],
        tied,
        priority,
        coinFlip,
        action: 'none',
      };
      return { ...state, players, bids, current, phase: 'bid-result' };
    }

    case 'CONTINUE_FROM_RESULT': {
      const cur = state.current;
      if (!cur) return state;
      if (cur.coinFlip) return { ...state, phase: 'coin' };
      if (cur.priority !== null) return { ...state, phase: 'action', actor: cur.priority };
      return { ...state, phase: 'no-action' };
    }

    case 'COIN_DONE':
      return { ...state, phase: 'action', actor: priorityOf(state) };

    case 'CHOOSE_ACTION':
      return { ...state, phase: action.action === 'question' ? 'ask' : 'truth' };

    case 'BACK_TO_ACTION':
      return { ...state, phase: 'action' };

    case 'ASK_QUESTION': {
      const asker = priorityOf(state);
      const defender = otherPlayer(asker);
      if (state.settings.mode === 'physical') {
        return {
          ...state,
          pendingQuestion: { questionId: action.questionId, params: action.params },
          phase: 'answer',
          actor: defender,
        };
      }
      const answer = answerQuestion(state.players[defender].hand, action.questionId, action.params);
      const entry = logIntel(state, asker, {
        questionId: action.questionId,
        params: action.params,
        answer,
      });
      return {
        ...state,
        intel: [...state.intel, entry],
        lastIntel: entry,
        current: finishRound(state, { action: 'question', intel: entry }),
        phase: 'answer-result',
        actor: asker,
      };
    }

    case 'SUBMIT_ANSWER': {
      const asker = priorityOf(state);
      const pending = state.pendingQuestion;
      if (!pending) return state;
      const entry = logIntel(state, asker, {
        questionId: pending.questionId,
        params: pending.params,
        answer: action.answer,
      });
      return {
        ...state,
        intel: [...state.intel, entry],
        lastIntel: entry,
        pendingQuestion: null,
        current: finishRound(state, { action: 'question', intel: entry }),
        phase: 'answer-result',
        actor: asker,
      };
    }

    case 'SUBMIT_GUESS': {
      const asker = priorityOf(state);
      const defender = otherPlayer(asker);
      if (state.settings.mode === 'physical') {
        return { ...state, pendingGuess: action.ranks, phase: 'verify', actor: defender };
      }
      const truth = handRanks(state.players[defender].hand);
      const correct = action.ranks.every((r, i) => r === truth[i]);
      return resolveGuess(state, asker, action.ranks, correct);
    }

    case 'VERIFY_GUESS': {
      const asker = priorityOf(state);
      const ranks = state.pendingGuess ?? [];
      return resolveGuess(state, asker, ranks, action.correct);
    }

    case 'SET_DRAFT': {
      const drafts: GameState['drafts'] = [state.drafts[0], state.drafts[1]];
      drafts[action.player] = action.ranks;
      return { ...state, drafts };
    }

    case 'NEXT_ROUND': {
      const rounds = state.current ? [...state.rounds, state.current] : state.rounds;
      return {
        ...state,
        rounds,
        players: [
          { ...state.players[0], tokens: state.players[0].tokens + REFILL_TOKENS },
          { ...state.players[1], tokens: state.players[1].tokens + REFILL_TOKENS },
        ],
        round: state.round + 1,
        bids: [null, null],
        current: null,
        pendingQuestion: null,
        pendingGuess: null,
        lastIntel: null,
        phase: 'bid',
        actor: 0,
      };
    }

    case 'PLAY_AGAIN':
      return {
        ...initialState,
        settings: state.settings,
        players: [freshPlayer(state.players[0].name), freshPlayer(state.players[1].name)],
      };

    default:
      return state;
  }
}

function resolveGuess(state: GameState, asker: PlayerId, ranks: Rank[], correct: boolean): GameState {
  const record = finishRound(state, { action: 'truth', guess: ranks, correct });
  if (correct) {
    return {
      ...state,
      current: record,
      rounds: [...state.rounds, record],
      pendingGuess: null,
      winner: asker,
      phase: 'final',
    };
  }
  return { ...state, current: record, pendingGuess: null, phase: 'truth-result' };
}
