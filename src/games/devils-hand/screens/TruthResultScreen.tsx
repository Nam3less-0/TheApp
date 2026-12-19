import { useDevilsHand } from '../context';
import { RankRow } from '../components/HandRow';
import { Eyebrow, Heading, PageWrap, Panel, PrimaryButton } from '../components/ui';
import type { Rank } from '../types';

export default function TruthResultScreen() {
  const { state, dispatch } = useDevilsHand();
  const guesserId = state.current?.priority;
  const guesser = guesserId === null || guesserId === undefined ? null : state.players[guesserId];
  const guess: Rank[] = state.current?.guess ?? [];

  return (
    <PageWrap>
      <Eyebrow className="mb-3 text-center">Round {state.round} &middot; verdict</Eyebrow>
      <Panel>
        <div className="flex flex-col gap-4 py-4 text-center">
          <span className="text-4xl text-bad" aria-hidden="true">
            &#10007;
          </span>
          <Heading>Incorrect</Heading>
          <p className="mx-auto max-w-[34ch] font-body text-sm text-text-mid">
            {guesser?.name} missed at least one position. No hint about which. No extra penalty, the
            round simply ends.
          </p>
          <RankRow ranks={guess} />
          <PrimaryButton onClick={() => dispatch({ type: 'NEXT_ROUND' })}>
            Next round &middot; +2 tokens each
          </PrimaryButton>
        </div>
      </Panel>
    </PageWrap>
  );
}
