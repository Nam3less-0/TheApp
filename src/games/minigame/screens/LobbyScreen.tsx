import { motion } from 'framer-motion';
import { useMinigame } from '../context';
import { MINIGAMES } from '../engines';
import MinigamePanel, { MinigamePageWrap, PrimaryButton } from '../components/MinigamePanel';
import PlayerAvatar from '../components/PlayerAvatar';
import Scoreboard from '../components/Scoreboard';

export default function LobbyScreen() {
  const { state, dispatch } = useMinigame();
  const played = state.history.length > 0;

  function randomize() {
    const index = Math.floor(Math.random() * MINIGAMES.length);
    dispatch({ type: 'SELECT_GAME', index });
  }

  return (
    <MinigamePageWrap>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <p className="mb-1 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-[#B39DFF]">
          {played ? 'Points are carrying' : 'Pick one · or shuffle'}
        </p>
        <h1 className="mb-3 text-center font-display text-[30px] font-extrabold tracking-[-0.5px] text-text-hi sm:text-[36px]">
          Minigame
        </h1>
        <p className="mb-7 text-center font-body text-sm leading-relaxed text-text-mid">
          {played
            ? 'Choose the next game, or randomize. The highest total at the end of the night wins.'
            : 'Choose a game, or randomize. Play another afterwards if you want — points carry, and the highest total wins the night.'}
        </p>
      </motion.div>

      <MinigamePanel className="mb-4">
        <p className="mb-3 font-body text-sm font-bold text-text-hi">Tonight&rsquo;s players</p>
        <ul className="flex flex-wrap gap-2.5">
          {state.players.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-1.5 pr-3.5"
            >
              <PlayerAvatar name={p.name} size="sm" />
              <span className="font-body text-sm font-semibold text-text-hi">{p.name}</span>
              {played && (
                <span className="font-mono text-[11px] text-text-low">{p.score}</span>
              )}
            </li>
          ))}
        </ul>
      </MinigamePanel>

      {played && (
        <MinigamePanel className="mb-4">
          <Scoreboard players={state.players} />
        </MinigamePanel>
      )}

      <div className="mb-4 flex flex-col gap-3">
        {MINIGAMES.map((g, i) => (
          <motion.button
            key={g.id}
            type="button"
            onClick={() => dispatch({ type: 'SELECT_GAME', index: i })}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.08, duration: 0.3 }}
            className="relative overflow-hidden rounded-2xl border px-4 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6FD9]"
            style={{ borderColor: `${g.accent}44`, background: `linear-gradient(150deg, ${g.accent}12, #1A1C20 70%)` }}
          >
            <span
              className="absolute left-0 top-0 h-full w-0.5"
              style={{ background: g.accent }}
              aria-hidden="true"
            />
            <div className="flex items-center gap-3">
              <span className="text-2xl" aria-hidden="true">
                {g.glyph}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-extrabold text-text-hi">{g.title}</p>
                <p className="font-body text-[12.5px] text-text-mid">{g.tagline}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <PrimaryButton onClick={randomize}>Randomize</PrimaryButton>
      {played && (
        <button
          type="button"
          onClick={() => dispatch({ type: 'END_NIGHT' })}
          className="mt-3 w-full rounded-xl border border-line px-4 py-3 font-body text-sm font-semibold text-text-mid transition-colors hover:border-line-bright hover:text-text-hi"
        >
          End the night
        </button>
      )}
    </MinigamePageWrap>
  );
}
