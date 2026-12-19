import type { MinigameAction, MinigameSession } from './types';
import { MINIGAMES } from './engines';
import { createFixedPlayers } from './utils';

export const initialMinigameState: MinigameSession = {
  phase: 'lobby',
  players: createFixedPlayers(),
  gameIndex: -1,
  lastOutcome: null,
  history: [],
};

export function minigameReducer(state: MinigameSession, action: MinigameAction): MinigameSession {
  switch (action.type) {
    case 'SELECT_GAME': {
      if (state.phase !== 'lobby') return state;
      if (action.index < 0 || action.index >= MINIGAMES.length) return state;
      return { ...state, phase: 'manual', gameIndex: action.index, lastOutcome: null };
    }

    case 'CANCEL_PICK': {
      if (state.phase !== 'manual') return state;
      return { ...state, phase: 'lobby', lastOutcome: null };
    }

    case 'BEGIN_GAME': {
      if (state.phase !== 'manual') return state;
      return { ...state, phase: 'play' };
    }

    case 'RESOLVE_GAME': {
      if (state.phase !== 'play') return state;
      const engine = MINIGAMES[state.gameIndex];
      const { deltas } = action.outcome;
      const players = state.players.map((p) =>
        deltas[p.id] ? { ...p, score: p.score + deltas[p.id] } : p,
      );
      return {
        ...state,
        players,
        phase: 'result',
        lastOutcome: action.outcome,
        history: [
          ...state.history,
          {
            gameId: engine.id,
            gameTitle: engine.title,
            glyph: engine.glyph,
            headline: action.outcome.headline,
            summary: action.outcome.summary,
            deltas,
          },
        ],
      };
    }

    case 'PICK_ANOTHER': {
      if (state.phase !== 'result') return state;
      return { ...state, phase: 'lobby', lastOutcome: null };
    }

    case 'END_NIGHT': {
      if (state.phase !== 'result' && state.phase !== 'lobby') return state;
      if (state.history.length === 0) return state;
      return { ...state, phase: 'final', lastOutcome: null };
    }

    case 'RESTART': {
      return { ...initialMinigameState, players: createFixedPlayers() };
    }

    default:
      return state;
  }
}
