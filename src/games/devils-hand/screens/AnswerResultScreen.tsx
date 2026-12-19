import { useState } from 'react';
import { useDevilsHand } from '../context';
import { describeQuestion, formatAnswer } from '../questions';
import { Eyebrow, PageWrap, PassGate, Panel, PrimaryButton } from '../components/ui';

export default function AnswerResultScreen() {
  const { state, dispatch } = useDevilsHand();
  const actor = state.actor;
  const me = state.players[actor];
  const physical = state.settings.mode === 'physical';
  const [ready, setReady] = useState(!physical);
  const entry = state.lastIntel;

  if (!entry) return null;

  if (!ready) {
    return (
      <PassGate
        player={actor}
        name={me.name}
        title="Answer received"
        note="Pass the device back. This answer is for your eyes only."
        onReady={() => setReady(true)}
      />
    );
  }

  return (
    <PageWrap>
      <Eyebrow className="mb-3 text-center">{me.name} &middot; intel gained</Eyebrow>
      <Panel>
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <p className="max-w-[30ch] font-body text-sm text-text-mid">
            {describeQuestion(entry.questionId, entry.params)}
          </p>
          <p className="font-display text-4xl font-extrabold text-gold-bright sm:text-5xl">
            {formatAnswer(entry.answer)}
          </p>
          <p className="max-w-[34ch] font-body text-[12px] text-text-low">
            Saved to your Intel. It&rsquo;s there whenever you open Intel &amp; notes.
          </p>
          <div className="mt-3 w-full">
            <PrimaryButton onClick={() => dispatch({ type: 'NEXT_ROUND' })}>
              Next round &middot; +2 tokens each
            </PrimaryButton>
          </div>
        </div>
      </Panel>
    </PageWrap>
  );
}
