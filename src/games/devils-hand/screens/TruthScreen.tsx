import { useState } from 'react';
import { useDevilsHand } from '../context';
import { otherPlayer } from '../reducer';
import IntelSheet from '../components/IntelSheet';
import { RankSlotsInput } from '../components/Pickers';
import {
  ConfirmButton,
  Eyebrow,
  GhostButton,
  Heading,
  PageWrap,
  Panel,
} from '../components/ui';
import type { Rank } from '../types';

export default function TruthScreen() {
  const { state, dispatch } = useDevilsHand();
  const actor = state.actor;
  const rival = state.players[otherPlayer(actor)];
  const draft = state.drafts[actor];
  const [intelOpen, setIntelOpen] = useState(false);

  const complete = draft.every((r) => r !== null);

  return (
    <PageWrap>
      <Eyebrow className="mb-1">{state.players[actor].name} &middot; final guess</Eyebrow>
      <Heading>Name {rival.name}&rsquo;s row</Heading>
      <p className="mb-5 font-body text-sm text-text-mid">
        Set the rank for each of the 8 positions, left to right. Suits don&rsquo;t matter. All 8 right
        wins the game.
      </p>

      <Panel>
        <RankSlotsInput
          value={draft}
          onChange={(ranks) => dispatch({ type: 'SET_DRAFT', player: actor, ranks })}
        />
      </Panel>

      <div className="mt-5">
        <ConfirmButton
          label="Lock in guess"
          confirmLabel="This is your one guess for the round. Submit it?"
          disabled={!complete}
          onConfirm={() => dispatch({ type: 'SUBMIT_GUESS', ranks: draft as Rank[] })}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <GhostButton onClick={() => dispatch({ type: 'BACK_TO_ACTION' })}>&larr; Back</GhostButton>
        <GhostButton onClick={() => setIntelOpen(true)}>Intel &amp; notes</GhostButton>
      </div>
      {intelOpen && <IntelSheet viewer={actor} onClose={() => setIntelOpen(false)} />}
    </PageWrap>
  );
}
