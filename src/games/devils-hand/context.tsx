import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import { initialState, reducer } from './reducer';
import type { GameAction, GameState } from './types';

interface DevilsHandContextValue {
  state: GameState;
  dispatch: Dispatch<GameAction>;
}

const DevilsHandContext = createContext<DevilsHandContextValue | null>(null);

export function DevilsHandProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <DevilsHandContext.Provider value={{ state, dispatch }}>
      {children}
    </DevilsHandContext.Provider>
  );
}

export function useDevilsHand() {
  const ctx = useContext(DevilsHandContext);
  if (!ctx) throw new Error('useDevilsHand must be used within DevilsHandProvider');
  return ctx;
}
