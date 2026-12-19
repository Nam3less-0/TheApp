import { useState } from 'react';
import { useDevilsHand } from '../context';
import { describeQuestion, formatAnswer } from '../questions';
import type { PlayerId } from '../types';
import { RankSlotsInput } from './Pickers';
import { Sheet } from './ui';

/** A player's private notebook: every answer they've earned, plus a scratch guess row. */
export default function IntelSheet({
  viewer,
  onClose,
}: {
  viewer: PlayerId;
  onClose: () => void;
}) {
  const { state, dispatch } = useDevilsHand();
  const [tab, setTab] = useState<'answers' | 'notes'>('answers');
  const entries = state.intel.filter((e) => e.asker === viewer).reverse();

  const tabBtn = (id: 'answers' | 'notes', label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => setTab(id)}
      className={`flex-1 rounded-lg py-2 font-body text-[13px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright ${
        tab === id ? 'bg-surface-raised text-text-hi' : 'text-text-mid hover:text-text-hi'
      }`}
    >
      {label}
    </button>
  );

  return (
    <Sheet title={`${state.players[viewer].name}'s intel`} onClose={onClose}>
      <div className="mb-4 flex gap-1 rounded-xl border border-line bg-deep p-1" role="tablist">
        {tabBtn('answers', `Answers (${entries.length})`)}
        {tabBtn('notes', 'Guess notes')}
      </div>

      {tab === 'answers' ? (
        entries.length === 0 ? (
          <p className="py-6 text-center font-body text-sm text-text-mid">
            Nothing yet. Win a bid and ask a question &mdash; every answer is saved here.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {entries.map((e) => (
              <li key={e.id} className="rounded-xl border border-line bg-surface px-3.5 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-text-low">
                  Round {e.round}
                </p>
                <p className="font-body text-[13px] text-text-mid">
                  {describeQuestion(e.questionId, e.params)}
                </p>
                <p className="mt-0.5 font-display text-lg font-bold text-gold-bright">
                  {formatAnswer(e.answer)}
                </p>
              </li>
            ))}
          </ul>
        )
      ) : (
        <div>
          <p className="mb-3 font-body text-[12px] text-text-mid">
            Scratch pad only you can see. Whatever you set here pre-fills your Truth guess.
          </p>
          <RankSlotsInput
            value={state.drafts[viewer]}
            onChange={(ranks) => dispatch({ type: 'SET_DRAFT', player: viewer, ranks })}
          />
        </div>
      )}
    </Sheet>
  );
}
