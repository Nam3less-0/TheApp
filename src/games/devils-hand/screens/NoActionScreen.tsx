import { useDevilsHand } from '../context';
import { Eyebrow, Heading, PageWrap, Panel, PrimaryButton } from '../components/ui';

export default function NoActionScreen() {
  const { state, dispatch } = useDevilsHand();
  return (
    <PageWrap>
      <Eyebrow className="mb-3 text-center">Round {state.round} &middot; stalemate</Eyebrow>
      <Panel>
        <div className="flex flex-col gap-4 py-4 text-center">
          <Heading>Nobody acts</Heading>
          <p className="mx-auto max-w-[34ch] font-body text-sm text-text-mid">
            The bids tied, so no question and no guess this round. All wagered tokens are still gone.
          </p>
          <PrimaryButton onClick={() => dispatch({ type: 'NEXT_ROUND' })}>
            Next round &middot; +2 tokens each
          </PrimaryButton>
        </div>
      </Panel>
    </PageWrap>
  );
}
