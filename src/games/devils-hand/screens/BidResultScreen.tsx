import { useDevilsHand } from '../context';
import { Avatar, Eyebrow, Heading, PageWrap, Panel, PrimaryButton } from '../components/ui';

export default function BidResultScreen() {
  const { state, dispatch } = useDevilsHand();
  const cur = state.current;
  if (!cur) return null;

  const winnerId = cur.priority;
  const winner = winnerId === null ? null : state.players[winnerId];

  let title: string;
  let body: string;
  let button: string;
  if (cur.tied && cur.coinFlip) {
    title = 'Dead tie';
    body = 'Both bids were identical. A coin flip breaks the stalemate.';
    button = 'Flip the coin';
  } else if (cur.tied) {
    title = 'Dead tie';
    body = 'Both bids were identical, so nobody gets to act this round.';
    button = 'Continue';
  } else {
    title = `${winner?.name} wins the bid`;
    body = 'Bid amounts stay secret. Every wagered token is spent.';
    button = `${winner?.name} acts`;
  }

  return (
    <PageWrap>
      <Eyebrow className="mb-3 text-center">Round {state.round} &middot; bids revealed</Eyebrow>
      <Panel>
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          {winner && winnerId !== null ? (
            <Avatar name={winner.name} player={winnerId} size="xl" />
          ) : (
            <div className="flex gap-3">
              <Avatar name={state.players[0].name} player={0} size="lg" />
              <Avatar name={state.players[1].name} player={1} size="lg" />
            </div>
          )}
          <Heading>{title}</Heading>
          <p className="max-w-[34ch] font-body text-sm text-text-mid">{body}</p>
          <PrimaryButton className="mt-2" onClick={() => dispatch({ type: 'CONTINUE_FROM_RESULT' })}>
            {button}
          </PrimaryButton>
        </div>
      </Panel>
    </PageWrap>
  );
}
