import { useMemo, useState } from 'react';
import type { GameProps, Player } from '../../types';
import MinigamePanel, { PrimaryButton } from '../../components/MinigamePanel';
import PlayerAvatar from '../../components/PlayerAvatar';
import { shuffle } from '../../utils';

const STARTING_COINS = 100;
const PRIZE_POOL = [3, 2, 2, 1, 1];

type Phase = 'intro' | 'gate' | 'bid' | 'reveal';

interface LotResult {
  prize: number;
  bids: Record<string, number>;
  winnerId: string;
  paidIds: string[];
  tiedForTop: boolean;
}

function resolveBids(bids: Record<string, number>, players: Player[]) {
  const amounts = players.map((p) => bids[p.id] ?? 0);
  const max = Math.max(...amounts);
  const top = players.filter((p) => (bids[p.id] ?? 0) === max);
  const winner = top[Math.floor(Math.random() * top.length)];
  const paid = new Set(top.map((p) => p.id));
  const below = amounts.filter((amount) => amount < max);
  if (below.length > 0) {
    const second = Math.max(...below);
    players.forEach((p) => {
      if ((bids[p.id] ?? 0) === second) paid.add(p.id);
    });
  }
  return { winnerId: winner.id, paidIds: [...paid], tiedForTop: top.length > 1 };
}

export default function AuctionPlay({ players, onResolve }: GameProps) {
  const prizes = useMemo(() => shuffle(PRIZE_POOL), []);
  const [coins, setCoins] = useState<Record<string, number>>(() =>
    Object.fromEntries(players.map((p) => [p.id, STARTING_COINS])),
  );
  const [points, setPoints] = useState<Record<string, number>>(() =>
    Object.fromEntries(players.map((p) => [p.id, 0])),
  );
  const [lotIndex, setLotIndex] = useState(0);
  const [seatIndex, setSeatIndex] = useState(0);
  const [bids, setBids] = useState<Record<string, number>>({});
  const [offer, setOffer] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [last, setLast] = useState<LotResult | null>(null);

  const prize = prizes[lotIndex];
  const nextPrize = prizes[lotIndex + 1];
  const seat = players[seatIndex];
  const purse = coins[seat.id] ?? 0;

  function changeOffer(next: number) {
    setOffer(Math.max(0, Math.min(purse, next)));
  }

  function lockBid() {
    const amount = Math.max(0, Math.min(purse, offer));
    const nextBids = { ...bids, [seat.id]: amount };
    if (seatIndex + 1 < players.length) {
      setBids(nextBids);
      setSeatIndex(seatIndex + 1);
      setOffer(0);
      setPhase('gate');
      return;
    }

    const outcome = resolveBids(nextBids, players);
    const nextCoins = { ...coins };
    outcome.paidIds.forEach((id) => {
      nextCoins[id] -= nextBids[id] ?? 0;
    });
    const nextPoints = { ...points, [outcome.winnerId]: points[outcome.winnerId] + prize };
    setBids(nextBids);
    setCoins(nextCoins);
    setPoints(nextPoints);
    setLast({ prize, bids: nextBids, ...outcome });
    setPhase('reveal');
  }

  function continueLot() {
    if (lotIndex + 1 >= prizes.length) {
      finish();
      return;
    }
    setLotIndex(lotIndex + 1);
    setSeatIndex(0);
    setBids({});
    setOffer(0);
    setLast(null);
    setPhase('gate');
  }

  function finish() {
    const ranked = [...players].sort((a, b) => points[b.id] - points[a.id]);
    const top = points[ranked[0].id];
    const leaders = ranked.filter((p) => points[p.id] === top);
    const deltas: Record<string, number> = {};
    players.forEach((p) => {
      if (points[p.id] > 0) deltas[p.id] = points[p.id];
    });
    onResolve({
      deltas,
      headline:
        leaders.length > 1 ? `Tied on ${top} points` : `${leaders[0].name} takes the lots`,
      summary:
        leaders.length > 1
          ? `${leaders.map((p) => p.name).join(' and ')} finished level on ${top} points.`
          : `Won ${top} points across ${prizes.length} lots.`,
      details: ranked.map((p) => `${p.name}: ${points[p.id]} pts · ${coins[p.id]} coins left`),
    });
  }

  if (phase === 'intro') {
    return (
      <MinigamePanel>
        <p className="mb-1 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-[#E07A5F]">
          {STARTING_COINS} coins each
        </p>
        <h2 className="mb-4 text-center font-display text-xl font-extrabold text-text-hi">
          Outbid the table
        </h2>
        <p className="mb-5 text-center font-body text-sm text-text-mid">
          Five lots are worth 3, 2, 2, 1 and 1. Bid in secret. The highest bid takes the lot and pays.
          The next bid is thrown away. Everyone else gets their coins back.
        </p>
        <div className="mb-5 rounded-xl border border-line bg-surface px-3.5 py-3">
          <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-text-low">The trap</p>
          <p className="font-body text-[12.5px] leading-snug text-text-mid">
            Coming second costs the bid and wins nothing. A low bid is refunded, so the safe play is to
            duck a fight you don&rsquo;t mean to win — especially when the next lot is bigger.
          </p>
        </div>
        <PrimaryButton onClick={() => setPhase('gate')}>Open the first lot</PrimaryButton>
      </MinigamePanel>
    );
  }

  if (phase === 'gate') {
    return (
      <>
        <LotHeader prize={prize} nextPrize={nextPrize} lotIndex={lotIndex} total={prizes.length} />
        <MinigamePanel>
          <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 text-center">
            <PlayerAvatar name={seat.name} size="lg" />
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-low">Pass to</p>
            <h2 className="font-display text-2xl font-extrabold text-text-hi">{seat.name}</h2>
            <p className="font-body text-sm text-text-mid">{purse} coins left</p>
            <p className="max-w-[280px] font-body text-[12.5px] leading-snug text-text-mid">
              Everyone else look away. The bid stays hidden until all four are in.
            </p>
          </div>
          <CoinRow players={players} coins={coins} />
          <div className="mt-4">
            <PrimaryButton onClick={() => { setOffer(0); setPhase('bid'); }}>
              I&rsquo;m {seat.name}
            </PrimaryButton>
          </div>
        </MinigamePanel>
      </>
    );
  }

  if (phase === 'bid') {
    return (
      <>
        <LotHeader prize={prize} nextPrize={nextPrize} lotIndex={lotIndex} total={prizes.length} />
        <MinigamePanel>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <PlayerAvatar name={seat.name} size="sm" />
              <div>
                <p className="font-body text-sm font-bold text-text-hi">{seat.name}</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#E07A5F]">Secret bid</p>
              </div>
            </div>
            <p className="font-mono text-[12px] text-text-mid">{purse} coins</p>
          </div>

          <p className="mb-2 text-center font-mono text-[10px] uppercase tracking-wider text-text-low">Your bid</p>
          <p className="mb-4 text-center font-display text-5xl font-extrabold tabular-nums text-text-hi">{offer}</p>

          <div className="mb-4 grid grid-cols-4 gap-2">
            <Step label="−10" disabled={offer <= 0} onClick={() => changeOffer(offer - 10)} />
            <Step label="−1" disabled={offer <= 0} onClick={() => changeOffer(offer - 1)} />
            <Step label="+1" disabled={offer >= purse} onClick={() => changeOffer(offer + 1)} />
            <Step label="+10" disabled={offer >= purse} onClick={() => changeOffer(offer + 10)} />
          </div>
          <div className="mb-5 grid grid-cols-2 gap-2">
            <Step label="Pass" disabled={offer === 0} onClick={() => changeOffer(0)} />
            <Step label="All in" disabled={purse === 0 || offer === purse} onClick={() => changeOffer(purse)} />
          </div>

          <PrimaryButton onClick={lockBid}>
            {offer === 0 ? 'Lock in a pass' : `Lock in ${offer}`}
          </PrimaryButton>
        </MinigamePanel>
      </>
    );
  }

  if (phase === 'reveal' && last) {
    const rankedBids = [...players].sort((a, b) => (last.bids[b.id] ?? 0) - (last.bids[a.id] ?? 0));
    const winningBid = last.bids[last.winnerId] ?? 0;
    const secondAmount = Math.max(
      ...players.filter((p) => !isTopBid(last, p.id)).map((p) => last.bids[p.id] ?? 0),
      -1,
    );
    return (
      <>
        <LotHeader prize={last.prize} nextPrize={nextPrize} lotIndex={lotIndex} total={prizes.length} />
        <MinigamePanel>
          <p className="mb-1 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-text-low">
            {last.tiedForTop ? 'Coin flip' : 'Sold'}
          </p>
          <h2 className="mb-1 text-center font-display text-2xl font-extrabold text-[#7ED9A4]">
            {players.find((p) => p.id === last.winnerId)?.name} takes the {last.prize}
          </h2>
          <p className="mb-5 text-center font-body text-[13px] text-text-mid">
            {last.tiedForTop
              ? `Tied at ${winningBid}. A coin flip handed it over, and everyone on that bid pays.`
              : `Paid ${winningBid}.`}
          </p>

          <div className="mb-5 flex flex-col gap-2">
            {rankedBids.map((p) => {
              const bid = last.bids[p.id] ?? 0;
              const won = p.id === last.winnerId;
              const paid = last.paidIds.includes(p.id);
              const isSecond = !isTopBid(last, p.id) && bid === secondAmount && secondAmount >= 0;
              return (
                <div
                  key={p.id}
                  className="flex items-center gap-2 rounded-xl border px-3 py-2"
                  style={{
                    borderColor: won ? '#7ED9A466' : paid ? '#E07A5F66' : 'rgba(220,224,232,0.16)',
                    background: won ? 'rgba(126,217,164,0.1)' : paid ? 'rgba(224,122,95,0.1)' : 'rgba(26,28,32,0.6)',
                  }}
                >
                  <PlayerAvatar name={p.name} size="sm" />
                  <span className="min-w-0 flex-1 truncate font-body text-[13px] font-semibold text-text-hi">
                    {p.name}
                  </span>
                  <span className="font-display text-sm font-bold tabular-nums text-text-hi">{bid}</span>
                  <span
                    className="w-16 text-right font-mono text-[10px] uppercase tracking-wider"
                    style={{ color: won ? '#7ED9A4' : paid ? '#E07A5F' : '#8B8F99' }}
                  >
                    {won ? 'Won' : paid && bid > 0 ? (isSecond ? 'Second' : 'Tied') : 'Back'}
                  </span>
                </div>
              );
            })}
          </div>

          <CoinRow players={players} coins={coins} />
          <div className="mt-4">
            <PrimaryButton onClick={continueLot}>
              {lotIndex + 1 >= prizes.length ? 'Finish the auction' : 'Next lot'}
            </PrimaryButton>
          </div>
        </MinigamePanel>
      </>
    );
  }

  return null;
}

function isTopBid(result: LotResult, playerId: string) {
  const max = Math.max(...Object.values(result.bids));
  return (result.bids[playerId] ?? 0) === max;
}

function LotHeader({
  prize,
  nextPrize,
  lotIndex,
  total,
}: {
  prize: number;
  nextPrize?: number;
  lotIndex: number;
  total: number;
}) {
  return (
    <MinigamePanel className="mb-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-text-low">
          Lot {lotIndex + 1} of {total}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-text-low">Next</span>
      </div>
      <div className="flex items-center gap-2">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl font-display text-2xl font-extrabold text-void"
          style={{ background: 'linear-gradient(165deg, #F0A090, #E07A5F)' }}
        >
          {prize}
        </div>
        <div className="ml-auto">
          {nextPrize === undefined ? (
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-dashed border-line font-mono text-[11px] text-text-low">
              &mdash;
            </div>
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface font-display text-sm font-bold text-text-mid">
              {nextPrize}
            </div>
          )}
        </div>
      </div>
    </MinigamePanel>
  );
}

function CoinRow({ players, coins }: { players: Player[]; coins: Record<string, number> }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {players.map((p) => (
        <div key={p.id} className="flex items-center justify-between rounded-lg border border-line bg-surface px-2.5 py-1.5">
          <span className="truncate font-body text-[12px] text-text-mid">{p.name}</span>
          <span className="font-mono text-[11px] text-text-hi">{coins[p.id]}</span>
        </div>
      ))}
    </div>
  );
}

function Step({ label, disabled, onClick }: { label: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-xl border border-line bg-void px-2 py-2.5 font-display text-sm font-bold text-text-hi disabled:opacity-30"
    >
      {label}
    </button>
  );
}
