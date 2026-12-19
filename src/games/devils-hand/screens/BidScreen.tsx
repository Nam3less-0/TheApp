import { useRef, useState } from 'react';
import { useDevilsHand } from '../context';
import { useCountdown } from '../hooks';
import { isRedLight } from '../reducer';
import { HandRow } from '../components/HandRow';
import IntelSheet from '../components/IntelSheet';
import { NumberField } from '../components/Pickers';
import {
  Avatar,
  Eyebrow,
  GhostButton,
  PageWrap,
  PassGate,
  Panel,
  PrimaryButton,
  RedLight,
} from '../components/ui';
import TimerRing from '../../the-bet/components/TimerRing';

export default function BidScreen() {
  const { state, dispatch } = useDevilsHand();
  const actor = state.actor;
  const me = state.players[actor];
  const seconds = state.settings.bidSeconds;
  const timed = seconds > 0;
  const digital = state.settings.mode === 'digital';

  const [ready, setReady] = useState(false);
  const [amount, setAmountState] = useState(0);
  const amountRef = useRef(0);
  const lockedRef = useRef(false);
  const [intelOpen, setIntelOpen] = useState(false);
  const [peek, setPeek] = useState(false);

  function setAmount(n: number) {
    const v = Math.max(0, Math.min(me.tokens, n));
    amountRef.current = v;
    setAmountState(v);
  }

  function lock() {
    if (lockedRef.current) return;
    lockedRef.current = true;
    dispatch({
      type: 'LOCK_BID',
      player: actor,
      amount: amountRef.current,
      coin: Math.random() < 0.5 ? 0 : 1,
    });
  }

  const left = useCountdown(seconds, ready && timed, lock);

  if (!ready) {
    return (
      <PassGate
        player={actor}
        name={me.name}
        title={`Round ${state.round} \u00b7 blind bid`}
        note="Place your secret bid. Your opponent must not see the screen."
        onReady={() => setReady(true)}
      />
    );
  }

  const half = Math.floor(me.tokens / 2);
  const chip = (label: string, value: number) => (
    <button
      type="button"
      onClick={() => setAmount(value)}
      className={`flex-1 rounded-lg border py-2 font-mono text-[11px] uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright ${
        amount === value
          ? 'border-ember-bright/70 bg-ember-dim/25 text-text-hi'
          : 'border-line bg-deep text-text-mid hover:border-line-bright'
      }`}
    >
      {label}
    </button>
  );

  return (
    <PageWrap>
      <Eyebrow className="mb-3 text-center">Round {state.round} &middot; blind bid</Eyebrow>

      <Panel>
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={me.name} player={actor} size="lg" />
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-extrabold text-text-hi">{me.name}</p>
              <RedLight on={isRedLight(me.tokens)} />
            </div>
          </div>
          {timed && (
            <TimerRing
              diameter={60}
              strokeWidth={5}
              progress={left / seconds}
              strokeClassName="text-ember-bright"
              danger={left <= 5}
            >
              <span className="font-display text-base font-bold tabular-nums text-text-hi">
                {Math.ceil(left)}
              </span>
            </TimerRing>
          )}
        </div>

        <div className="mt-5 rounded-xl border border-line bg-surface px-4 py-3 text-center">
          <p className="font-mono text-[10px] uppercase tracking-wider text-text-low">
            You hold
          </p>
          <p className="font-display text-3xl font-extrabold tabular-nums text-gold-bright">
            {me.tokens}
            <span className="ml-1.5 font-body text-sm font-semibold text-text-mid">tokens</span>
          </p>
        </div>

        <p className="mb-2 mt-5 font-body text-sm font-bold text-text-hi">Your bid</p>
        <NumberField value={amount} min={0} max={me.tokens} onChange={(n) => setAmount(n ?? 0)} label="bid" />
        <div className="mt-2.5 flex gap-2">
          {chip('0', 0)}
          {me.tokens >= 2 && chip('Half', half)}
          {chip('All in', me.tokens)}
        </div>
        <p className="mt-3 text-center font-body text-[12px] text-text-mid">
          {me.tokens - amount} left after this bid &middot; +2 refill after the round
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <GhostButton onClick={() => setIntelOpen(true)}>Intel &amp; notes</GhostButton>
          {digital ? (
            <GhostButton onClick={() => setPeek((v) => !v)}>
              {peek ? 'Hide my hand' : 'Peek my hand'}
            </GhostButton>
          ) : (
            <span />
          )}
        </div>
        {digital && peek && (
          <div className="mt-3 rounded-xl border border-line bg-deep p-3">
            <HandRow cards={me.hand} />
          </div>
        )}

        <div className="mt-5">
          <PrimaryButton onClick={lock}>Lock bid: {amount}</PrimaryButton>
        </div>
      </Panel>

      {intelOpen && <IntelSheet viewer={actor} onClose={() => setIntelOpen(false)} />}
    </PageWrap>
  );
}
