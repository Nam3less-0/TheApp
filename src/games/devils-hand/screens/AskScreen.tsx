import { useState } from 'react';
import { useDevilsHand } from '../context';
import { otherPlayer } from '../reducer';
import { QUESTIONS, QUESTION_GROUPS, type QuestionDef } from '../questions';
import IntelSheet from '../components/IntelSheet';
import { PositionChips, RankPad, SuitPicker } from '../components/Pickers';
import { Eyebrow, GhostButton, Heading, PageWrap, PrimaryButton } from '../components/ui';
import type { QuestionId, QuestionParams, Rank, Suit } from '../types';

function paramReady(def: QuestionDef, positions: number[], suit: Suit | null, rank: Rank | null) {
  switch (def.param) {
    case 'positions3':
      return positions.length === 3;
    case 'suit':
      return suit !== null;
    case 'rank':
      return rank !== null;
    default:
      return true;
  }
}

export default function AskScreen() {
  const { state, dispatch } = useDevilsHand();
  const actor = state.actor;
  const rival = state.players[otherPlayer(actor)];
  const physical = state.settings.mode === 'physical';

  const [qid, setQid] = useState<QuestionId | null>(null);
  const [positions, setPositions] = useState<number[]>([]);
  const [suit, setSuit] = useState<Suit | null>(null);
  const [rank, setRank] = useState<Rank | null>(null);
  const [intelOpen, setIntelOpen] = useState(false);

  function choose(id: QuestionId) {
    if (id === qid) return;
    setQid(id);
    setPositions([]);
    setSuit(null);
    setRank(null);
  }

  function ask(def: QuestionDef) {
    const params: QuestionParams = {};
    if (def.param === 'positions3') params.positions = positions;
    if (def.param === 'suit' && suit) params.suit = suit;
    if (def.param === 'rank' && rank) params.rank = rank;
    dispatch({ type: 'ASK_QUESTION', questionId: def.id, params });
  }

  return (
    <PageWrap>
      <Eyebrow className="mb-1">{state.players[actor].name} &middot; question</Eyebrow>
      <Heading>Ask {rival.name}</Heading>
      <p className="mb-5 font-body text-sm text-text-mid">
        Pick one of the 11 questions.{' '}
        {physical
          ? `${rival.name} will answer from their real cards.`
          : 'The answer is worked out for you.'}
      </p>

      <div className="flex flex-col gap-5" role="radiogroup" aria-label="Questions">
        {QUESTION_GROUPS.map((group) => (
          <section key={group}>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-text-low">
              {group} &middot; {QUESTIONS.filter((q) => q.group === group).length}
            </p>
            <ul className="flex flex-col gap-2">
              {QUESTIONS.filter((q) => q.group === group).map((def) => {
                const on = qid === def.id;
                return (
                  <li
                    key={def.id}
                    className={`rounded-xl border transition-colors ${
                      on ? 'border-ember-bright/70 bg-surface-raised' : 'border-line bg-surface'
                    }`}
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => choose(def.id)}
                      className="flex w-full items-start gap-3 rounded-xl px-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright"
                    >
                      <span
                        className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 ${
                          on ? 'border-ember-bright bg-ember-bright' : 'border-line-bright'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block font-body text-[14px] font-bold text-text-hi">
                          {def.title}
                        </span>
                        <span className="mt-0.5 block font-body text-[12px] leading-snug text-text-mid">
                          {def.blurb}
                        </span>
                      </span>
                    </button>

                    {on && (
                      <div className="border-t border-line px-3.5 pb-3.5 pt-3">
                        {def.param === 'positions3' && (
                          <>
                            <p className="mb-2 font-body text-[12px] text-text-mid">
                              Choose exactly 3 positions &middot;{' '}
                              <span className="font-bold text-gold-bright">{positions.length}/3</span>
                            </p>
                            <PositionChips selected={positions} onChange={setPositions} max={3} />
                          </>
                        )}
                        {def.param === 'suit' && (
                          <>
                            <p className="mb-2 font-body text-[12px] text-text-mid">Choose a suit</p>
                            <SuitPicker value={suit} onPick={setSuit} />
                          </>
                        )}
                        {def.param === 'rank' && (
                          <>
                            <p className="mb-2 font-body text-[12px] text-text-mid">Choose a rank</p>
                            <RankPad selected={rank} onPick={setRank} />
                          </>
                        )}
                        <div className={def.param ? 'mt-4' : ''}>
                          <PrimaryButton
                            disabled={!paramReady(def, positions, suit, rank)}
                            onClick={() => ask(def)}
                          >
                            Ask this question
                          </PrimaryButton>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2">
        <GhostButton onClick={() => dispatch({ type: 'BACK_TO_ACTION' })}>&larr; Back</GhostButton>
        <GhostButton onClick={() => setIntelOpen(true)}>Intel &amp; notes</GhostButton>
      </div>
      {intelOpen && <IntelSheet viewer={actor} onClose={() => setIntelOpen(false)} />}
    </PageWrap>
  );
}
