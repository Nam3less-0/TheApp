import { Link } from 'react-router-dom';
import { useDevilsHand } from '../context';
import { describeQuestion, formatAnswer } from '../questions';
import { HandRow, RankRow } from '../components/HandRow';
import { Avatar, Eyebrow, Heading, PageWrap, Panel, PrimaryButton } from '../components/ui';
import type { PlayerId, RoundRecord } from '../types';

function roundLine(r: RoundRecord, names: [string, string]) {
  if (r.priority === null) return 'Tied bid \u2014 nobody acted';
  const who = names[r.priority];
  const how = r.coinFlip ? 'won the coin flip' : 'won the bid';
  if (r.action === 'question' && r.intel) {
    return `${who} ${how} and asked: ${describeQuestion(r.intel.questionId, r.intel.params)} \u2192 ${formatAnswer(r.intel.answer)}`;
  }
  if (r.action === 'truth') {
    return `${who} ${how} and guessed the row \u2014 ${r.correct ? 'correct!' : 'wrong'}`;
  }
  return `${who} ${how}`;
}

export default function FinalScreen() {
  const { state, dispatch } = useDevilsHand();
  const winnerId = state.winner;
  if (winnerId === null) return null;
  const winner = state.players[winnerId];
  const loserId: PlayerId = winnerId === 0 ? 1 : 0;
  const loser = state.players[loserId];
  const names: [string, string] = [state.players[0].name, state.players[1].name];
  const digital = state.settings.mode === 'digital';
  const lastGuess = state.current?.guess ?? [];

  return (
    <PageWrap>
      <Eyebrow className="mb-1 text-center">Game over</Eyebrow>
      <div className="mb-6 flex flex-col items-center gap-3 text-center">
        <span className="text-xl text-gold-bright" aria-hidden="true">
          &#9819;
        </span>
        <Avatar name={winner.name} player={winnerId} size="xl" />
        <Heading>{winner.name} cracked the hand</Heading>
        <p className="font-body text-sm text-text-mid">
          Named all 8 of {loser.name}&rsquo;s ranks in round {state.round}.
        </p>
      </div>

      <Panel>
        <p className="mb-3 font-body text-sm font-bold text-text-hi">
          {loser.name}&rsquo;s row, revealed
        </p>
        {digital ? <HandRow cards={loser.hand} /> : <RankRow ranks={lastGuess} />}
        {digital && (
          <>
            <p className="mb-3 mt-5 font-body text-sm font-bold text-text-hi">
              {winner.name}&rsquo;s row
            </p>
            <HandRow cards={winner.hand} />
          </>
        )}
      </Panel>

      <Panel className="mt-4">
        <p className="mb-3 font-body text-sm font-bold text-text-hi">Round recap</p>
        <ul className="flex flex-col gap-2.5">
          {state.rounds.map((r) => (
            <li key={r.round} className="rounded-xl border border-line bg-surface px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-text-low">Round {r.round}</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-text-mid">
                  Bids {names[0]} {r.bids[0]} &middot; {names[1]} {r.bids[1]}
                </span>
              </div>
              <p className="mt-1 font-body text-[13px] text-text-mid">{roundLine(r, names)}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="mt-4 flex flex-col gap-3">
        <PrimaryButton onClick={() => dispatch({ type: 'PLAY_AGAIN' })}>Play again</PrimaryButton>
        <Link
          to="/"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-4 py-3 text-center font-body text-sm font-semibold text-text-mid transition-colors hover:border-line-bright hover:text-text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright"
        >
          Back to shelf
        </Link>
      </div>
    </PageWrap>
  );
}
