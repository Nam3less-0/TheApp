import type { ReactNode } from 'react';
import type { Card, Rank } from '../types';
import { PlayingCard, RankChip, type CardState } from './PlayingCard';

function Cell({
  index,
  onSelect,
  selected,
  label,
  children,
}: {
  index: number;
  onSelect?: (i: number) => void;
  selected: boolean;
  label: string;
  children: ReactNode;
}) {
  const number = (
    <span
      className={`mt-1 block text-center font-mono text-[10px] ${
        selected ? 'text-gold-bright' : 'text-text-low'
      }`}
    >
      {index + 1}
    </span>
  );
  if (!onSelect) {
    return (
      <div className="min-w-0">
        {children}
        {number}
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      aria-label={label}
      aria-pressed={selected}
      className="min-w-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright"
    >
      {children}
      {number}
    </button>
  );
}

/** The 8-position row of cards, left (1) to right (8). */
export function HandRow({
  cards,
  faceDown = false,
  selected = null,
  conflicts = [],
  onSelect,
}: {
  cards: (Card | null)[];
  faceDown?: boolean;
  selected?: number | null;
  conflicts?: number[];
  onSelect?: (index: number) => void;
}) {
  return (
    <div className="grid grid-cols-8 gap-1 sm:gap-1.5">
      {cards.map((card, i) => {
        const state: CardState =
          selected === i ? 'selected' : conflicts.includes(i) ? 'conflict' : 'normal';
        return (
          <Cell
            key={i}
            index={i}
            onSelect={card ? onSelect : undefined}
            selected={selected === i}
            label={card ? `Position ${i + 1}` : `Position ${i + 1}, empty`}
          >
            <PlayingCard card={card} faceDown={faceDown} state={state} />
          </Cell>
        );
      })}
    </div>
  );
}

/** The same 8 positions, but ranks only (guesses and notes). */
export function RankRow({
  ranks,
  selected = null,
  onSelect,
}: {
  ranks: (Rank | null)[];
  selected?: number | null;
  onSelect?: (index: number) => void;
}) {
  return (
    <div className="grid grid-cols-8 gap-1 sm:gap-1.5">
      {ranks.map((rank, i) => (
        <Cell
          key={i}
          index={i}
          onSelect={onSelect}
          selected={selected === i}
          label={`Position ${i + 1}${rank ? `, ${rank}` : ', not set'}`}
        >
          <RankChip rank={rank} state={selected === i ? 'selected' : 'normal'} />
        </Cell>
      ))}
    </div>
  );
}
