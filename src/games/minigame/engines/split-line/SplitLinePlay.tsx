import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { GameProps, Player } from '../../types';
import MinigamePanel, { PrimaryButton } from '../../components/MinigamePanel';
import PlayerAvatar from '../../components/PlayerAvatar';
import { shuffle } from '../../utils';

const ZONE_VALUES = [1, 1, 2, 2, 3];
const TOKENS = 3;
const BATTLES_TO_WIN = 2;
const TOTAL_BATTLES = 3;
const ZONES = 5;

type TeamId = 'A' | 'B';
type Phase = 'intro' | 'gate' | 'place' | 'reveal' | 'battle-result';

interface Seat {
  player: Player;
  team: TeamId;
}

interface BattleScore {
  drops: number[][];
  totals: Record<TeamId, number[]>;
  swingIndex: number;
  /** Set when the swing zone was tied and both teams had tokens on it. */
  swingFlip: TeamId | null;
  aPoints: number;
  bPoints: number;
}

function emptyDraft(): number[] {
  return [0, 0, 0, 0, 0];
}

function scoreDrops(values: number[], seats: Seat[], drops: number[][]): BattleScore {
  const totals: Record<TeamId, number[]> = { A: emptyDraft(), B: emptyDraft() };
  drops.forEach((drop, seat) => {
    const team = seats[seat].team;
    drop.forEach((count, zone) => {
      totals[team][zone] += count;
    });
  });

  const swingIndex = Math.floor(Math.random() * ZONES);
  let swingFlip: TeamId | null = null;
  let aPoints = 0;
  let bPoints = 0;

  for (let zone = 0; zone < ZONES; zone += 1) {
    const worth = values[zone] * (zone === swingIndex ? 2 : 1);
    const a = totals.A[zone];
    const b = totals.B[zone];
    if (a > b) aPoints += worth;
    else if (b > a) bPoints += worth;
    else if (zone === swingIndex && a > 0) {
      swingFlip = Math.random() < 0.5 ? 'A' : 'B';
      if (swingFlip === 'A') aPoints += worth;
      else bPoints += worth;
    }
  }

  return { drops, totals, swingIndex, swingFlip, aPoints, bPoints };
}

function zoneOwner(
  totals: Record<TeamId, number[]>,
  zone: number,
  swingIndex: number,
  swingFlip: TeamId | null,
): TeamId | null {
  if (totals.A[zone] > totals.B[zone]) return 'A';
  if (totals.B[zone] > totals.A[zone]) return 'B';
  if (zone === swingIndex && swingFlip) return swingFlip;
  return null;
}

export default function SplitLinePlay({ players, onResolve }: GameProps) {
  const teams = useMemo(() => {
    const order = shuffle(players);
    return { A: [order[0], order[1]], B: [order[2], order[3]] } as Record<TeamId, Player[]>;
  }, [players]);

  const seats = useMemo<Seat[]>(
    () => [
      { player: teams.A[0], team: 'A' },
      { player: teams.B[0], team: 'B' },
      { player: teams.A[1], team: 'A' },
      { player: teams.B[1], team: 'B' },
    ],
    [teams],
  );

  const [battleIndex, setBattleIndex] = useState(0);
  const [battleWins, setBattleWins] = useState<Record<TeamId, number>>({ A: 0, B: 0 });
  const [values, setValues] = useState<number[]>(() => shuffle(ZONE_VALUES));
  const [phase, setPhase] = useState<Phase>('intro');
  const [seatIndex, setSeatIndex] = useState(0);
  const [drops, setDrops] = useState<(number[] | null)[]>([null, null, null, null]);
  const [draft, setDraft] = useState<number[]>(emptyDraft);
  const [battle, setBattle] = useState<BattleScore | null>(null);

  const teamColor = (t: TeamId) => (t === 'A' ? '#6FA8DC' : '#E8A33D');
  const spent = draft.reduce((sum, n) => sum + n, 0);
  const seat = seats[seatIndex];

  function bump(zone: number, delta: number) {
    setDraft((prev) => {
      const sum = prev.reduce((total, n) => total + n, 0);
      if (delta > 0 && sum >= TOKENS) return prev;
      if (delta < 0 && prev[zone] <= 0) return prev;
      const next = [...prev];
      next[zone] += delta;
      return next;
    });
  }

  function lockIn() {
    if (spent !== TOKENS) return;
    const nextDrops = drops.map((drop, i) => (i === seatIndex ? [...draft] : drop));
    if (seatIndex < seats.length - 1) {
      setDrops(nextDrops);
      setDraft(emptyDraft());
      setSeatIndex(seatIndex + 1);
      setPhase('gate');
      return;
    }
    const filled = nextDrops.map((drop) => drop ?? emptyDraft());
    setDrops(filled);
    setBattle(scoreDrops(values, seats, filled));
    setPhase('reveal');
  }

  function continueSeries() {
    if (!battle) return;
    const winner: TeamId | null =
      battle.aPoints > battle.bPoints ? 'A' : battle.bPoints > battle.aPoints ? 'B' : null;
    const nextWins = winner ? { ...battleWins, [winner]: battleWins[winner] + 1 } : battleWins;
    setBattleWins(nextWins);

    const someoneWon = nextWins.A >= BATTLES_TO_WIN || nextWins.B >= BATTLES_TO_WIN;
    if (someoneWon || battleIndex + 1 >= TOTAL_BATTLES) {
      finish(nextWins);
      return;
    }

    setBattleIndex(battleIndex + 1);
    setValues(shuffle(ZONE_VALUES));
    setDrops([null, null, null, null]);
    setDraft(emptyDraft());
    setSeatIndex(0);
    setBattle(null);
    setPhase('gate');
  }

  function finish(wins: Record<TeamId, number>) {
    const winner: TeamId | null = wins.A > wins.B ? 'A' : wins.B > wins.A ? 'B' : null;
    const deltas: Record<string, number> = {};
    if (winner) {
      teams[winner].forEach((p) => {
        deltas[p.id] = 4;
      });
    } else {
      players.forEach((p) => {
        deltas[p.id] = 2;
      });
    }
    const names = (t: TeamId) => teams[t].map((p) => p.name).join(' & ');
    onResolve({
      deltas,
      headline: winner ? `${names(winner)} take the line` : 'Deadlock — battles split',
      summary: winner
        ? `Won ${wins[winner]} of ${battleIndex + 1} battles.`
        : `Both sides won ${wins.A} battle${wins.A === 1 ? '' : 's'}.`,
      details: [
        `Team A — ${names('A')}: ${wins.A} battle win${wins.A === 1 ? '' : 's'}`,
        `Team B — ${names('B')}: ${wins.B} battle win${wins.B === 1 ? '' : 's'}`,
      ],
    });
  }

  if (phase === 'intro') {
    return (
      <MinigamePanel>
        <p className="mb-1 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-[#B39DFF]">
          Teams drawn at random
        </p>
        <h2 className="mb-5 text-center font-display text-xl font-extrabold text-text-hi">
          Two against two
        </h2>

        <div className="mb-5 flex flex-col gap-3">
          {(['A', 'B'] as TeamId[]).map((t) => (
            <div
              key={t}
              className="rounded-xl border px-3.5 py-3"
              style={{ borderColor: `${teamColor(t)}55`, background: `${teamColor(t)}12` }}
            >
              <p className="mb-2 font-mono text-[10px] uppercase tracking-wider" style={{ color: teamColor(t) }}>
                Team {t}
              </p>
              <div className="flex flex-wrap gap-2">
                {teams[t].map((p) => (
                  <span key={p.id} className="flex items-center gap-1.5">
                    <PlayerAvatar name={p.name} size="sm" />
                    <span className="font-body text-[13px] font-semibold text-text-hi">{p.name}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mb-5 rounded-xl border border-line bg-surface px-3.5 py-3">
          <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-text-low">No talking</p>
          <p className="font-body text-[12.5px] leading-snug text-text-mid">
            Each of you secretly places 3 tokens. Your partner never sees the drop, so you have to guess
            the same plan. After all four lock in, one random zone doubles — and a tied swing zone is a
            coin flip.
          </p>
        </div>

        <PrimaryButton onClick={() => setPhase('gate')}>Start battle 1</PrimaryButton>
      </MinigamePanel>
    );
  }

  if (phase === 'gate') {
    return (
      <MinigamePanel>
        <BattleMeta index={battleIndex} wins={battleWins} />
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 text-center">
          <PlayerAvatar name={seat.player.name} size="lg" />
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-low">Pass to</p>
          <h2 className="font-display text-2xl font-extrabold text-text-hi">{seat.player.name}</h2>
          <p className="font-body text-sm font-semibold" style={{ color: teamColor(seat.team) }}>
            Team {seat.team}
          </p>
          <p className="max-w-[280px] font-body text-[12.5px] leading-snug text-text-mid">
            Everyone else look away. This drop stays hidden until all four are in.
          </p>
        </div>
        <PrimaryButton onClick={() => setPhase('place')}>I&rsquo;m {seat.player.name}</PrimaryButton>
      </MinigamePanel>
    );
  }

  if (phase === 'place') {
    return (
      <MinigamePanel>
        <BattleMeta index={battleIndex} wins={battleWins} />
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PlayerAvatar name={seat.player.name} size="sm" />
            <div>
              <p className="font-body text-sm font-bold text-text-hi">{seat.player.name}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: teamColor(seat.team) }}>
                Team {seat.team} · secret drop
              </p>
            </div>
          </div>
          <p className="font-mono text-[12px] text-text-mid">{TOKENS - spent} left</p>
        </div>

        <div className="mb-4 flex flex-col gap-2">
          {values.map((value, zone) => (
            <div
              key={zone}
              className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2"
            >
              <ValueBadge value={value} />
              <span className="font-mono text-[11px] text-text-low">Zone {zone + 1}</span>
              <span className="ml-auto flex items-center gap-2">
                <StepButton label="−" disabled={draft[zone] === 0} onClick={() => bump(zone, -1)} />
                <span className="w-5 text-center font-display text-base font-extrabold text-text-hi">
                  {draft[zone]}
                </span>
                <StepButton label="+" disabled={spent >= TOKENS} onClick={() => bump(zone, 1)} />
              </span>
            </div>
          ))}
        </div>

        <p className="mb-4 text-center font-body text-[12px] text-text-low">
          One more token than the other team takes the zone. One zone doubles after the reveal.
        </p>
        <PrimaryButton onClick={lockIn} disabled={spent !== TOKENS}>
          {spent === TOKENS ? 'Lock in' : `Place all ${TOKENS} tokens`}
        </PrimaryButton>
      </MinigamePanel>
    );
  }

  if (phase === 'reveal' && battle) {
    return (
      <MinigamePanel>
        <BattleMeta index={battleIndex} wins={battleWins} />
        <h2 className="mb-4 text-center font-display text-xl font-extrabold text-text-hi">Drops are in</h2>
        <DropTable seats={seats} values={values} drops={battle.drops} teamColor={teamColor} />
        <div className="mb-5 mt-4 grid grid-cols-2 gap-2">
          {(['A', 'B'] as TeamId[]).map((t) => (
            <div
              key={t}
              className="rounded-xl border px-3 py-2"
              style={{ borderColor: `${teamColor(t)}55`, background: `${teamColor(t)}12` }}
            >
              <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: teamColor(t) }}>
                Team {t} · per zone
              </p>
              <p className="font-display text-sm font-bold text-text-hi">{battle.totals[t].join(' · ')}</p>
            </div>
          ))}
        </div>
        <PrimaryButton onClick={() => setPhase('battle-result')}>Flip the swing</PrimaryButton>
      </MinigamePanel>
    );
  }

  if (phase === 'battle-result' && battle) {
    const winner: TeamId | null =
      battle.aPoints > battle.bPoints ? 'A' : battle.bPoints > battle.aPoints ? 'B' : null;
    const swingValue = values[battle.swingIndex] * 2;
    return (
      <MinigamePanel>
        <p className="mb-1 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-text-low">
          Battle {battleIndex + 1} result
        </p>
        <h2
          className="mb-3 text-center font-display text-2xl font-extrabold"
          style={{ color: winner ? teamColor(winner) : '#8B8F99' }}
        >
          {winner
            ? `Team ${winner} wins ${battle.aPoints}–${battle.bPoints}`
            : `Drawn ${battle.aPoints}–${battle.bPoints}`}
        </h2>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 rounded-xl border px-3.5 py-2.5 text-center"
          style={{ borderColor: '#C9A44A88', background: 'rgba(201,164,74,0.12)' }}
        >
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#EAC870]">Swing</p>
          <p className="font-body text-[13px] text-text-hi">
            Zone {battle.swingIndex + 1} is worth {swingValue}
            {battle.swingFlip
              ? ` — it was tied, coin flip to Team ${battle.swingFlip}`
              : battle.totals.A[battle.swingIndex] + battle.totals.B[battle.swingIndex] === 0
                ? ' — nobody played it'
                : ''}
          </p>
        </motion.div>

        <div className="mb-5 flex flex-col gap-2">
          {values.map((value, zone) => {
            const owner = zoneOwner(battle.totals, zone, battle.swingIndex, battle.swingFlip);
            const swung = zone === battle.swingIndex;
            return (
              <div
                key={zone}
                className="flex items-center gap-2 rounded-xl border px-3 py-2"
                style={{
                  borderColor: owner ? `${teamColor(owner)}66` : 'rgba(220,224,232,0.16)',
                  background: owner ? `${teamColor(owner)}12` : 'rgba(26,28,32,0.6)',
                }}
              >
                <ValueBadge value={swung ? value * 2 : value} />
                <span className="font-mono text-[11px] text-text-low">
                  Zone {zone + 1}
                  {swung ? ' · swing' : ''}
                </span>
                <span className="ml-auto flex items-center gap-2 font-mono text-[12px]">
                  <span style={{ color: teamColor('A') }}>{battle.totals.A[zone]}</span>
                  <span className="text-text-low">vs</span>
                  <span style={{ color: teamColor('B') }}>{battle.totals.B[zone]}</span>
                </span>
                <span
                  className="w-14 text-right font-mono text-[10px] uppercase tracking-wider"
                  style={{ color: owner ? teamColor(owner) : '#8B8F99' }}
                >
                  {owner ? `Team ${owner}` : 'Tie'}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mb-5 flex items-center justify-center gap-4 font-mono text-[12px]">
          <span style={{ color: teamColor('A') }}>
            Team A: {battleWins.A + (winner === 'A' ? 1 : 0)}
          </span>
          <span className="text-text-low">·</span>
          <span style={{ color: teamColor('B') }}>
            Team B: {battleWins.B + (winner === 'B' ? 1 : 0)}
          </span>
        </div>

        <PrimaryButton onClick={continueSeries}>Continue</PrimaryButton>
      </MinigamePanel>
    );
  }

  return null;
}

function BattleMeta({ index, wins }: { index: number; wins: Record<TeamId, number> }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <span className="font-mono text-[10px] uppercase tracking-wider text-text-low">
        Battle {index + 1} of {TOTAL_BATTLES}
      </span>
      <span className="font-mono text-[10px] text-text-low">
        A {wins.A} · B {wins.B}
      </span>
    </div>
  );
}

function ValueBadge({ value }: { value: number }) {
  const background = value >= 3 ? '#C9A44A' : value === 2 ? '#6B7280' : '#3F4450';
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-display text-sm font-extrabold"
      style={{ background, color: '#131417' }}
    >
      {value}
    </span>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label === '+' ? 'Add a token' : 'Remove a token'}
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-void font-display text-base font-bold text-text-hi disabled:opacity-30"
    >
      {label}
    </button>
  );
}

function DropTable({
  seats,
  values,
  drops,
  teamColor,
}: {
  seats: Seat[];
  values: number[];
  drops: number[][];
  teamColor: (team: TeamId) => string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="grid grid-cols-[minmax(0,1fr)_repeat(5,1.6rem)] items-center gap-1">
        <span />
        {values.map((value, zone) => (
          <span key={zone} className="text-center font-mono text-[10px] text-text-low">
            {value}
          </span>
        ))}
      </div>
      {seats.map((seat, i) => (
        <div
          key={seat.player.id}
          className="grid grid-cols-[minmax(0,1fr)_repeat(5,1.6rem)] items-center gap-1"
        >
          <span className="truncate font-body text-[12.5px] font-semibold" style={{ color: teamColor(seat.team) }}>
            {seat.player.name}
          </span>
          {drops[i].map((count, zone) => (
            <span key={zone} className="text-center font-mono text-[12px] text-text-hi">
              {count}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
