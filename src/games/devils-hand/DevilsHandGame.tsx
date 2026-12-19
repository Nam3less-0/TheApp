import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useDevilsHand } from './context';
import MatchStrip from './components/MatchStrip';
import SetupScreen from './screens/SetupScreen';
import BuildScreen from './screens/BuildScreen';
import BidScreen from './screens/BidScreen';
import BidResultScreen from './screens/BidResultScreen';
import CoinScreen from './screens/CoinScreen';
import ActionScreen from './screens/ActionScreen';
import AskScreen from './screens/AskScreen';
import AnswerScreen from './screens/AnswerScreen';
import AnswerResultScreen from './screens/AnswerResultScreen';
import TruthScreen from './screens/TruthScreen';
import VerifyScreen from './screens/VerifyScreen';
import TruthResultScreen from './screens/TruthResultScreen';
import NoActionScreen from './screens/NoActionScreen';
import FinalScreen from './screens/FinalScreen';

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-[2] min-h-svh">
      <div className="border-b border-line bg-void/60 backdrop-blur-[12px]">
        <div className="mx-auto flex max-w-[960px] items-center justify-between gap-4 px-5 py-2.5">
          <Link
            to="/"
            className="font-mono text-xs text-text-low transition-colors hover:text-text-mid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright"
          >
            &larr; Shelf
          </Link>
          <span className="font-display text-sm font-bold text-ember-bright">Devil&rsquo;s Hand</span>
          <span className="w-12" aria-hidden="true" />
        </div>
      </div>
      {children}
    </div>
  );
}

function QuitRow() {
  const { dispatch } = useDevilsHand();
  const [armed, setArmed] = useState(false);
  return (
    <div className="mx-auto max-w-[560px] px-4 pb-10 text-center sm:px-5">
      {armed ? (
        <p className="font-body text-[12px] text-text-mid">
          End this game and go back to setup?{' '}
          <button
            type="button"
            onClick={() => dispatch({ type: 'PLAY_AGAIN' })}
            className="font-bold text-bad underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright"
          >
            Yes, end it
          </button>{' '}
          &middot;{' '}
          <button
            type="button"
            onClick={() => setArmed(false)}
            className="font-bold text-text-hi underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright"
          >
            Keep playing
          </button>
        </p>
      ) : (
        <button
          type="button"
          onClick={() => setArmed(true)}
          className="font-mono text-[11px] text-text-low transition-colors hover:text-text-mid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright"
        >
          End game
        </button>
      )}
    </div>
  );
}

export default function DevilsHandGame() {
  const { state } = useDevilsHand();

  let screen: ReactNode;
  switch (state.phase) {
    case 'setup':
      screen = <SetupScreen />;
      break;
    case 'build':
      screen = <BuildScreen />;
      break;
    case 'bid':
      screen = <BidScreen />;
      break;
    case 'bid-result':
      screen = <BidResultScreen />;
      break;
    case 'coin':
      screen = <CoinScreen />;
      break;
    case 'action':
      screen = <ActionScreen />;
      break;
    case 'ask':
      screen = <AskScreen />;
      break;
    case 'answer':
      screen = <AnswerScreen />;
      break;
    case 'answer-result':
      screen = <AnswerResultScreen />;
      break;
    case 'truth':
      screen = <TruthScreen />;
      break;
    case 'verify':
      screen = <VerifyScreen />;
      break;
    case 'truth-result':
      screen = <TruthResultScreen />;
      break;
    case 'no-action':
      screen = <NoActionScreen />;
      break;
    case 'final':
      screen = <FinalScreen />;
      break;
    default:
      screen = null;
  }

  const inGame = state.phase !== 'setup';
  // Re-mount every private screen when the device changes hands, so each starts at its pass-gate.
  const screenKey = `${state.phase}-${state.actor}-${state.round}`;

  return (
    <Shell>
      {inGame && <MatchStrip />}
      <div key={screenKey}>{screen}</div>
      {inGame && state.phase !== 'final' && <QuitRow />}
    </Shell>
  );
}
