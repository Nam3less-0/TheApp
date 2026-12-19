import { SUIT_SYMBOL, isRedSuit } from '../cards';
import type { Card, Rank } from '../types';

const FACE = 'linear-gradient(160deg, #F7F8FB, #C9CDD6)';
const BACK = 'linear-gradient(150deg, #2A2D33, #16181C)';

export type CardState = 'normal' | 'selected' | 'conflict';

function borderFor(state: CardState): string {
  if (state === 'selected') return '#EAC870';
  if (state === 'conflict') return '#D6294A';
  return 'rgba(0,0,0,0.25)';
}

export function PlayingCard({
  card,
  faceDown = false,
  state = 'normal',
}: {
  card: Card | null;
  faceDown?: boolean;
  state?: CardState;
}) {
  if (!card) {
    return (
      <div
        className="flex aspect-[5/7] w-full items-center justify-center rounded-lg border border-dashed border-line-bright text-text-low"
        aria-hidden="true"
      >
        <span className="font-mono text-[10px]">&middot;</span>
      </div>
    );
  }

  if (faceDown) {
    return (
      <div
        className="flex aspect-[5/7] w-full items-center justify-center rounded-lg border"
        style={{ background: BACK, borderColor: 'rgba(224,122,95,0.45)' }}
        aria-label="Hidden card"
      >
        <span className="text-ember-bright/70" aria-hidden="true">
          &#9830;
        </span>
      </div>
    );
  }

  const red = isRedSuit(card.suit);
  return (
    <div
      className="flex aspect-[5/7] w-full flex-col items-center justify-center rounded-lg border-2"
      style={{
        background: FACE,
        borderColor: borderFor(state),
        color: red ? '#C0203F' : '#14161A',
        boxShadow: state === 'selected' ? '0 0 0 2px rgba(234,200,112,0.35)' : 'none',
      }}
    >
      <span className="font-display text-[13px] font-bold leading-none sm:text-[18px]">
        {card.rank}
      </span>
      <span className="mt-0.5 text-[13px] leading-none sm:text-[20px]">
        {SUIT_SYMBOL[card.suit]}
      </span>
    </div>
  );
}

/** A rank-only chip (no suit), used for guesses and the rank pad. */
export function RankChip({
  rank,
  state = 'normal',
}: {
  rank: Rank | null;
  state?: CardState;
}) {
  return (
    <div
      className={`flex aspect-[5/7] w-full items-center justify-center rounded-lg border-2 ${
        rank ? '' : 'border-dashed bg-transparent'
      }`}
      style={
        rank
          ? { background: FACE, borderColor: borderFor(state), color: '#14161A' }
          : { borderColor: state === 'selected' ? '#EAC870' : 'rgba(220,224,232,0.22)' }
      }
    >
      <span
        className={`font-display text-[13px] font-bold leading-none sm:text-[18px] ${
          rank ? '' : 'text-text-low'
        }`}
      >
        {rank ?? '?'}
      </span>
    </div>
  );
}
