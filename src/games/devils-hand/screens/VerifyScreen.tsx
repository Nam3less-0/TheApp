import { useState } from 'react';
import { useDevilsHand } from '../context';
import { otherPlayer } from '../reducer';
import { RankRow } from '../components/HandRow';
import { Eyebrow, GhostButton, Heading, PageWrap, PassGate, Panel, PrimaryButton } from '../components/ui';

/** Physical mode: the defender checks the guess against their real row. */
export default function VerifyScreen() {
  const { state, dispatch } = useDevilsHand();
  const defenderId = state.actor;
  const defender = state.players[defenderId];
  const guesser = state.players[otherPlayer(defenderId)];
  const [ready, setReady] = useState(false);
  const guess = state.pendingGuess ?? [];

  if (!ready) {
    return (
      <PassGate
        player={defenderId}
        name={defender.name}
        title={`${guesser.name} made a final guess`}
        note="Check it against your real cards. Be honest."
        onReady={() => setReady(true)}
      />
    );
  }

  return (
    <PageWrap>
      <Eyebrow className="mb-1">{defender.name} &middot; verify</Eyebrow>
      <Heading>Is it exactly right?</Heading>
      <p className="mb-5 font-body text-sm text-text-mid">
        {guesser.name} guessed these ranks, positions 1&ndash;8. Suits don&rsquo;t count.
      </p>

      <Panel>
        <RankRow ranks={guess} />
        <p className="mt-4 text-center font-body text-[12px] text-text-mid">
          Every single position has to match for a win.
        </p>
        <div className="mt-5 flex flex-col gap-2.5">
          <PrimaryButton onClick={() => dispatch({ type: 'VERIFY_GUESS', correct: true })}>
            Yes &mdash; all 8 match
          </PrimaryButton>
          <GhostButton onClick={() => dispatch({ type: 'VERIFY_GUESS', correct: false })}>
            No &mdash; at least one is wrong
          </GhostButton>
        </div>
      </Panel>
    </PageWrap>
  );
}
