import { useMemo, useState } from 'react';
import { useDevilsHand } from '../context';
import { HAND_SIZE, fixSuitOrder, randomHand, validateHand, cardKey } from '../cards';
import { HandRow } from '../components/HandRow';
import { CardPicker } from '../components/Pickers';
import {
  ConfirmButton,
  Eyebrow,
  GhostButton,
  Heading,
  PageWrap,
  PassGate,
  Panel,
} from '../components/ui';
import type { Card } from '../types';

export default function BuildScreen() {
  const { state, dispatch } = useDevilsHand();
  const player = state.actor;
  const name = state.players[player].name;
  const rival = state.players[player === 0 ? 1 : 0].name;

  const [ready, setReady] = useState(false);
  const [cards, setCards] = useState<Card[]>([]);
  const [selected, setSelected] = useState<number | null>(null);

  const check = useMemo(() => validateHand(cards), [cards]);
  const slots: (Card | null)[] = Array.from({ length: HAND_SIZE }, (_, i) => cards[i] ?? null);
  const canLock = cards.length === HAND_SIZE && check.conflicts.length === 0;

  if (!ready) {
    return (
      <PassGate
        player={player}
        name={name}
        title="Build your hand"
        note={`Pick your 8 cards in secret. ${rival}, look away.`}
        onReady={() => setReady(true)}
      />
    );
  }

  function toggle(card: Card) {
    const key = cardKey(card);
    const at = cards.findIndex((c) => cardKey(c) === key);
    if (at >= 0) {
      setCards(cards.filter((_, i) => i !== at));
      setSelected(null);
    } else if (cards.length < HAND_SIZE) {
      setCards([...cards, card]);
    }
  }

  function move(delta: -1 | 1) {
    if (selected === null) return;
    const target = selected + delta;
    if (target < 0 || target >= cards.length) return;
    const next = [...cards];
    [next[selected], next[target]] = [next[target], next[selected]];
    setCards(next);
    setSelected(target);
  }

  function removeSelected() {
    if (selected === null) return;
    setCards(cards.filter((_, i) => i !== selected));
    setSelected(null);
  }

  function onRandom() {
    setCards(randomHand());
    setSelected(null);
  }

  return (
    <PageWrap>
      <Eyebrow className="mb-1">{name} &middot; secret</Eyebrow>
      <Heading>Build your hand</Heading>
      <p className="mb-5 font-body text-sm text-text-mid">
        Pick 8 cards and arrange them left to right. Same-suit cards must climb from low to high;
        different suits can go anywhere.
      </p>

      <Panel>
        <HandRow
          cards={slots}
          selected={selected}
          conflicts={check.conflicts}
          onSelect={(i) => setSelected((cur) => (cur === i ? null : i))}
        />

        <div className="mt-3 min-h-[44px]">
          {selected !== null && cards[selected] ? (
            <div className="grid grid-cols-3 gap-2">
              <GhostButton onClick={() => move(-1)} disabled={selected === 0}>
                &larr; Left
              </GhostButton>
              <GhostButton onClick={() => move(1)} disabled={selected >= cards.length - 1}>
                Right &rarr;
              </GhostButton>
              <GhostButton onClick={removeSelected}>Remove</GhostButton>
            </div>
          ) : (
            <p className="text-center font-body text-[12px] text-text-mid">
              {cards.length === 0
                ? 'Tap cards below to add them. Tap a card in the row to move it.'
                : `${cards.length}/${HAND_SIZE} picked${
                    cards.length < HAND_SIZE ? '' : ' \u2014 tap a card to move it'
                  }`}
            </p>
          )}
        </div>

        {check.messages.length > 0 && (
          <div
            className="mt-3 rounded-xl border border-crimson-bright/50 bg-crimson/15 px-3.5 py-2.5"
            role="alert"
          >
            {check.messages.slice(0, 2).map((m) => (
              <p key={m} className="font-body text-[12px] text-bad">
                {m}
              </p>
            ))}
            <button
              type="button"
              onClick={() => setCards(fixSuitOrder(cards))}
              className="mt-1.5 font-body text-[12px] font-bold text-gold-bright underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright"
            >
              Fix the order for me
            </button>
          </div>
        )}
      </Panel>

      <Panel className="mt-4">
        <CardPicker cards={cards} onToggle={toggle} />
        <div className="mt-4 grid grid-cols-2 gap-2">
          <GhostButton onClick={onRandom}>Random hand</GhostButton>
          <GhostButton
            onClick={() => {
              setCards([]);
              setSelected(null);
            }}
            disabled={cards.length === 0}
          >
            Clear
          </GhostButton>
        </div>
      </Panel>

      <div className="mt-5">
        <ConfirmButton
          label="Lock in hand"
          confirmLabel="Locked hands can't be changed. Ready?"
          disabled={!canLock}
          onConfirm={() => dispatch({ type: 'LOCK_HAND', player, hand: cards })}
        />
      </div>
    </PageWrap>
  );
}
