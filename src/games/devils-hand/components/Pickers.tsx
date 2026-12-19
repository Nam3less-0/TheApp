import { useState } from 'react';
import {
  HAND_SIZE,
  RANKS,
  SUITS,
  SUIT_NAME,
  SUIT_SYMBOL,
  cardKey,
  isRedSuit,
} from '../cards';
import type { Card, Rank, Suit } from '../types';
import { RankRow } from './HandRow';

const FACE = 'linear-gradient(160deg, #F7F8FB, #C9CDD6)';

/** 13 ranks, A through K. */
export function RankPad({
  selected,
  onPick,
}: {
  selected?: Rank | null;
  onPick: (rank: Rank) => void;
}) {
  return (
    <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Pick a rank">
      {RANKS.map((rank) => {
        const on = selected === rank;
        return (
          <button
            key={rank}
            type="button"
            onClick={() => onPick(rank)}
            aria-pressed={on}
            className="flex aspect-[5/6] items-center justify-center rounded-lg border-2 font-display text-base font-bold text-[#14161A] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright active:scale-95"
            style={{
              background: FACE,
              borderColor: on ? '#EAC870' : 'rgba(0,0,0,0.25)',
              boxShadow: on ? '0 0 0 2px rgba(234,200,112,0.35)' : 'none',
            }}
          >
            {rank}
          </button>
        );
      })}
    </div>
  );
}

/** Eight position slots plus a rank pad. Picking a rank fills the slot and moves on. */
export function RankSlotsInput({
  value,
  onChange,
}: {
  value: (Rank | null)[];
  onChange: (next: (Rank | null)[]) => void;
}) {
  const [active, setActive] = useState(() => {
    const firstEmpty = value.findIndex((r) => r === null);
    return firstEmpty === -1 ? 0 : firstEmpty;
  });

  function pick(rank: Rank) {
    const next = [...value];
    next[active] = rank;
    onChange(next);
    const after = next.findIndex((r, i) => i > active && r === null);
    if (after !== -1) setActive(after);
    else if (active < HAND_SIZE - 1) setActive(active + 1);
  }

  function clearActive() {
    const next = [...value];
    next[active] = null;
    onChange(next);
  }

  const filled = value.filter((r) => r !== null).length;

  return (
    <div>
      <RankRow ranks={value} selected={active} onSelect={setActive} />
      <p className="mb-3 mt-2.5 text-center font-body text-[12px] text-text-mid">
        Position <span className="font-bold text-gold-bright">{active + 1}</span> &middot;{' '}
        {filled}/{HAND_SIZE} set
      </p>
      <RankPad selected={value[active]} onPick={pick} />
      <button
        type="button"
        onClick={clearActive}
        className="mt-2.5 w-full rounded-lg border border-line py-2 font-mono text-[11px] uppercase tracking-wider text-text-mid hover:border-line-bright hover:text-text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright"
      >
        Clear position {active + 1}
      </button>
    </div>
  );
}

/** Suit tabs plus a 13-rank grid. Tap a card to add it to the row, tap again to remove it. */
export function CardPicker({
  cards,
  onToggle,
}: {
  cards: Card[];
  onToggle: (card: Card) => void;
}) {
  const [suit, setSuit] = useState<Suit>('S');
  const used = new Set(cards.map(cardKey));
  const full = cards.length >= HAND_SIZE;

  return (
    <div>
      <div className="mb-3 grid grid-cols-4 gap-2" role="tablist" aria-label="Suit">
        {SUITS.map((s) => {
          const count = cards.filter((c) => c.suit === s).length;
          const on = s === suit;
          return (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setSuit(s)}
              className={`flex flex-col items-center rounded-xl border px-2 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright ${
                on ? 'border-ember-bright/70 bg-surface-raised' : 'border-line bg-surface'
              }`}
              aria-label={`${SUIT_NAME[s]}, ${count} picked`}
            >
              <span
                className="text-2xl leading-none"
                style={{ color: isRedSuit(s) ? '#E0506E' : '#ECEEF2' }}
              >
                {SUIT_SYMBOL[s]}
              </span>
              <span className="mt-1 font-mono text-[10px] text-text-mid">{count} picked</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {RANKS.map((rank) => {
          const card: Card = { rank, suit };
          const isUsed = used.has(cardKey(card));
          const blocked = full && !isUsed;
          return (
            <button
              key={rank}
              type="button"
              disabled={blocked}
              onClick={() => onToggle(card)}
              aria-pressed={isUsed}
              aria-label={`${rank} of ${SUIT_NAME[suit]}${isUsed ? ', picked' : ''}`}
              className={`relative flex aspect-[5/6] flex-col items-center justify-center rounded-lg border-2 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 ${
                isUsed ? 'opacity-45' : ''
              }`}
              style={{
                background: FACE,
                borderColor: isUsed ? '#9BC53D' : 'rgba(0,0,0,0.25)',
                color: isRedSuit(suit) ? '#C0203F' : '#14161A',
              }}
            >
              <span className="font-display text-sm font-bold leading-none">{rank}</span>
              <span className="mt-0.5 text-base leading-none">{SUIT_SYMBOL[suit]}</span>
              {isUsed && (
                <span
                  className="absolute right-0.5 top-0.5 text-[10px] font-bold text-[#3E6B10]"
                  aria-hidden="true"
                >
                  &#10003;
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SuitPicker({
  value,
  onPick,
}: {
  value: Suit | null;
  onPick: (suit: Suit) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-2" role="group" aria-label="Pick a suit">
      {SUITS.map((s) => {
        const on = value === s;
        return (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            aria-pressed={on}
            aria-label={SUIT_NAME[s]}
            className={`flex items-center justify-center rounded-xl border py-3 text-3xl leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright ${
              on ? 'border-gold-bright bg-surface-raised' : 'border-line bg-deep hover:border-line-bright'
            }`}
            style={{ color: isRedSuit(s) ? '#E0506E' : '#ECEEF2' }}
          >
            {SUIT_SYMBOL[s]}
          </button>
        );
      })}
    </div>
  );
}

/** Toggle chips for positions 1-8. `max` caps how many can be selected. */
export function PositionChips({
  selected,
  onChange,
  max,
}: {
  selected: number[];
  onChange: (next: number[]) => void;
  max?: number;
}) {
  function toggle(pos: number) {
    if (selected.includes(pos)) {
      onChange(selected.filter((p) => p !== pos));
    } else if (max === undefined || selected.length < max) {
      onChange([...selected, pos].sort((a, b) => a - b));
    }
  }
  return (
    <div className="grid grid-cols-8 gap-1.5" role="group" aria-label="Pick positions">
      {Array.from({ length: HAND_SIZE }, (_, i) => i + 1).map((pos) => {
        const on = selected.includes(pos);
        const locked = !on && max !== undefined && selected.length >= max;
        return (
          <button
            key={pos}
            type="button"
            onClick={() => toggle(pos)}
            disabled={locked}
            aria-pressed={on}
            aria-label={`Position ${pos}`}
            className={`flex aspect-square items-center justify-center rounded-lg border font-display text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright disabled:cursor-not-allowed disabled:opacity-35 ${
              on
                ? 'border-gold-bright bg-gold/20 text-gold-bright'
                : 'border-line bg-deep text-text-mid hover:border-line-bright'
            }`}
          >
            {pos}
          </button>
        );
      })}
    </div>
  );
}

/** Big stepper with a typeable value. null = nothing entered yet. */
export function NumberField({
  value,
  min,
  max,
  onChange,
  label,
}: {
  value: number | null;
  min: number;
  max: number;
  onChange: (next: number | null) => void;
  label: string;
}) {
  function clamp(n: number) {
    return Math.max(min, Math.min(max, n));
  }
  const btn =
    'flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-line-bright bg-deep font-display text-2xl font-bold text-text-hi transition-colors hover:border-ember-bright/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright disabled:cursor-not-allowed disabled:opacity-35';
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        className={btn}
        aria-label={`Decrease ${label}`}
        disabled={value !== null && value <= min}
        onClick={() => onChange(value === null ? min : clamp(value - 1))}
      >
        &minus;
      </button>
      <input
        type="text"
        inputMode="numeric"
        aria-label={label}
        value={value === null ? '' : String(value)}
        placeholder={'\u2013'}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 3);
          onChange(digits === '' ? null : clamp(Number(digits)));
        }}
        className="min-w-0 flex-1 rounded-xl border border-line-bright bg-deep py-3 text-center font-display text-4xl font-extrabold tabular-nums text-text-hi outline-none placeholder:text-text-low focus-visible:border-ember-bright focus-visible:ring-1 focus-visible:ring-ember-bright"
      />
      <button
        type="button"
        className={btn}
        aria-label={`Increase ${label}`}
        disabled={value !== null && value >= max}
        onClick={() => onChange(value === null ? min : clamp(value + 1))}
      >
        +
      </button>
    </div>
  );
}
