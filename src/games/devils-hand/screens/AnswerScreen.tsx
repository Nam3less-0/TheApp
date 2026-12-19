import { useState } from 'react';
import { useDevilsHand } from '../context';
import { otherPlayer } from '../reducer';
import { describeQuestion, getQuestion } from '../questions';
import { NumberField, PositionChips } from '../components/Pickers';
import { Eyebrow, Heading, PageWrap, PassGate, Panel, PrimaryButton } from '../components/ui';
import type { Answer } from '../types';

/** Physical mode: the defender types in the honest answer from their real cards. */
export default function AnswerScreen() {
  const { state, dispatch } = useDevilsHand();
  const defenderId = state.actor;
  const defender = state.players[defenderId];
  const asker = state.players[otherPlayer(defenderId)];
  const pending = state.pendingQuestion;

  const [ready, setReady] = useState(false);
  const [num, setNum] = useState<number | null>(null);
  const [positions, setPositions] = useState<number[]>([]);
  const [maxPos, setMaxPos] = useState<number[]>([]);
  const [minPos, setMinPos] = useState<number[]>([]);

  if (!pending) return null;
  const def = getQuestion(pending.questionId);

  if (!ready) {
    return (
      <PassGate
        player={defenderId}
        name={defender.name}
        title={`${asker.name} asked a question`}
        note="Answer truthfully from your real cards."
        onReady={() => setReady(true)}
      />
    );
  }

  const [lo, hi] = def.range ?? [0, 0];
  const valid =
    def.answer === 'number'
      ? num !== null && num >= lo && num <= hi
      : def.answer === 'extremes'
        ? maxPos.length > 0 && minPos.length > 0
        : true;

  function submit() {
    let answer: Answer;
    if (def.answer === 'number') answer = { kind: 'number', value: num ?? 0 };
    else if (def.answer === 'extremes') answer = { kind: 'extremes', max: maxPos, min: minPos };
    else answer = { kind: 'positions', positions };
    dispatch({ type: 'SUBMIT_ANSWER', answer });
  }

  return (
    <PageWrap>
      <Eyebrow className="mb-1">{defender.name} &middot; answer honestly</Eyebrow>
      <Heading>{describeQuestion(pending.questionId, pending.params)}</Heading>
      <p className="mb-5 font-body text-sm text-text-mid">{def.blurb}</p>

      <Panel>
        {def.answer === 'number' && (
          <>
            <p className="mb-2 font-body text-sm font-bold text-text-hi">Your answer</p>
            <NumberField value={num} min={lo} max={hi} onChange={setNum} label="answer" />
            <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-wider text-text-low">
              Possible range {lo}&ndash;{hi}
            </p>
          </>
        )}

        {def.answer === 'positions' && (
          <>
            <p className="mb-1 font-body text-sm font-bold text-text-hi">Matching positions</p>
            <p className="mb-3 font-body text-[12px] text-text-mid">
              Tap every position that matches. Leave all unselected if none do.
            </p>
            <PositionChips selected={positions} onChange={setPositions} />
            <p className="mt-2.5 text-center font-body text-[12px] text-text-mid">
              {positions.length === 0 ? 'None selected' : `Positions ${positions.join(', ')}`}
            </p>
          </>
        )}

        {def.answer === 'extremes' && (
          <div className="flex flex-col gap-5">
            <div>
              <p className="mb-1 font-body text-sm font-bold text-text-hi">Highest card(s)</p>
              <p className="mb-2 font-body text-[12px] text-text-mid">Select every tied position.</p>
              <PositionChips selected={maxPos} onChange={setMaxPos} />
            </div>
            <div>
              <p className="mb-1 font-body text-sm font-bold text-text-hi">Lowest card(s)</p>
              <p className="mb-2 font-body text-[12px] text-text-mid">Select every tied position.</p>
              <PositionChips selected={minPos} onChange={setMinPos} />
            </div>
          </div>
        )}

        <div className="mt-6">
          <PrimaryButton disabled={!valid} onClick={submit}>
            Send answer
          </PrimaryButton>
        </div>
      </Panel>
    </PageWrap>
  );
}
