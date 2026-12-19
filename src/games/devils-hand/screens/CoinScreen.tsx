import { useEffect, useState } from 'react';
import { useDevilsHand } from '../context';
import { getInitials } from '../theme';
import { Eyebrow, PageWrap, Panel, PrimaryButton } from '../components/ui';

const SPINS = 5;

export default function CoinScreen() {
  const { state, dispatch } = useDevilsHand();
  const [flipping, setFlipping] = useState(false);
  const [settled, setSettled] = useState(false);

  const winnerId = state.current?.priority ?? 0;
  const winner = state.players[winnerId];
  // Even multiples of 360 land on the front face (player 1); +180 lands on the back (player 2).
  const finalDeg = SPINS * 360 + (winnerId === 1 ? 180 : 0);

  useEffect(() => {
    const start = window.setTimeout(() => setFlipping(true), 250);
    return () => window.clearTimeout(start);
  }, []);

  useEffect(() => {
    if (!flipping) return undefined;
    const done = window.setTimeout(() => setSettled(true), 1750);
    return () => window.clearTimeout(done);
  }, [flipping]);

  return (
    <PageWrap>
      <Eyebrow className="mb-3 text-center">Stalemate breaker</Eyebrow>
      <Panel>
        <div className="flex flex-col items-center gap-6 py-6">
          <p className="font-body text-sm text-text-mid">
            {settled ? `${winner.name} takes priority.` : 'Flipping the coin\u2026'}
          </p>

          <div className="coin-scene h-40 w-40">
            <div
              className={`coin-disc h-40 w-40 ${flipping ? 'is-flipping' : ''}`}
              style={{ ['--fy' as string]: `${finalDeg}deg` }}
            >
              <div
                className="coin-face coin-face--front"
                style={{ background: 'linear-gradient(150deg, #f6c9bd, #E07A5F 55%, #7A3526)' }}
              >
                <span className="font-display text-3xl font-extrabold text-void">
                  {getInitials(state.players[0].name)}
                </span>
                <span className="max-w-[110px] truncate font-mono text-[10px] uppercase tracking-wider text-void/70">
                  {state.players[0].name}
                </span>
              </div>
              <div
                className="coin-face coin-face--back"
                style={{ background: 'linear-gradient(150deg, #cfe3f5, #6FA8DC 55%, #2E4F6E)' }}
              >
                <span className="font-display text-3xl font-extrabold text-void">
                  {getInitials(state.players[1].name)}
                </span>
                <span className="max-w-[110px] truncate font-mono text-[10px] uppercase tracking-wider text-void/70">
                  {state.players[1].name}
                </span>
              </div>
            </div>
          </div>

          <PrimaryButton disabled={!settled} onClick={() => dispatch({ type: 'COIN_DONE' })}>
            {settled ? `${winner.name} acts` : 'Landing\u2026'}
          </PrimaryButton>
        </div>
      </Panel>
    </PageWrap>
  );
}
