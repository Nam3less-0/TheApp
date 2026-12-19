import { useState } from 'react';
import { useDevilsHand } from '../context';
import { otherPlayer } from '../reducer';
import IntelSheet from '../components/IntelSheet';
import { Eyebrow, GhostButton, Heading, PageWrap, PassGate } from '../components/ui';
import type { ReactNode } from 'react';

function BigOption({
  tag,
  title,
  body,
  onClick,
}: {
  tag: string;
  title: string;
  body: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full rounded-2xl border border-line-bright p-4 text-left transition-[border-color,transform] hover:border-ember-bright/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright motion-safe:hover:-translate-y-0.5"
      style={{ background: 'linear-gradient(165deg, #222428, #1A1C20 75%)' }}
    >
      <span className="font-mono text-[10px] uppercase tracking-wider text-ember-bright">{tag}</span>
      <span className="mt-1 block font-display text-xl font-extrabold text-text-hi">{title}</span>
      <span className="mt-1.5 block font-body text-[13px] leading-snug text-text-mid">{body}</span>
    </button>
  );
}

export default function ActionScreen() {
  const { state, dispatch } = useDevilsHand();
  const actor = state.actor;
  const me = state.players[actor];
  const rival = state.players[otherPlayer(actor)];
  const [ready, setReady] = useState(false);
  const [intelOpen, setIntelOpen] = useState(false);

  if (!ready) {
    return (
      <PassGate
        player={actor}
        name={me.name}
        title={`Round ${state.round} \u00b7 you won the bid`}
        note="Choose your move in private."
        onReady={() => setReady(true)}
      />
    );
  }

  return (
    <PageWrap>
      <Eyebrow className="mb-1">{me.name} &middot; your move</Eyebrow>
      <Heading>Question or Truth?</Heading>
      <p className="mb-5 font-body text-sm text-text-mid">
        You won the bid. Pick one action for this round.
      </p>

      <div className="flex flex-col gap-3">
        <BigOption
          tag="Safe intel"
          title="Question"
          body={`Pick 1 of the 11 fixed questions. ${rival.name} must answer 100% truthfully.`}
          onClick={() => dispatch({ type: 'CHOOSE_ACTION', action: 'question' })}
        />
        <BigOption
          tag="All or nothing"
          title="Truth"
          body={
            <>
              Name all 8 ranks of {rival.name}&rsquo;s row in order. Every one right wins the game on
              the spot. Any wrong and you only hear &ldquo;incorrect&rdquo;.
            </>
          }
          onClick={() => dispatch({ type: 'CHOOSE_ACTION', action: 'truth' })}
        />
      </div>

      <div className="mt-4">
        <GhostButton className="w-full" onClick={() => setIntelOpen(true)}>
          Intel &amp; notes
        </GhostButton>
      </div>
      {intelOpen && <IntelSheet viewer={actor} onClose={() => setIntelOpen(false)} />}
    </PageWrap>
  );
}
