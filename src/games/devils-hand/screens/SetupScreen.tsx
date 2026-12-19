import { useState } from 'react';
import { useDevilsHand } from '../context';
import { Avatar, Eyebrow, Heading, PageWrap, Panel, PrimaryButton } from '../components/ui';
import { RulesContent } from '../components/RulesContent';
import type { CardMode, PlayerId, Settings, TieRule } from '../types';

function Choice<T extends string | number>({
  value,
  current,
  onPick,
  title,
  body,
}: {
  value: T;
  current: T;
  onPick: (v: T) => void;
  title: string;
  body?: string;
}) {
  const on = value === current;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={() => onPick(value)}
      className={`flex-1 rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright ${
        on ? 'border-ember-bright/70 bg-ember-dim/25' : 'border-line bg-surface hover:border-line-bright'
      }`}
    >
      <span className={`block font-body text-[14px] font-bold ${on ? 'text-text-hi' : 'text-text-mid'}`}>
        {title}
      </span>
      {body && (
        <span className="mt-0.5 block font-body text-[12px] leading-snug text-text-mid">{body}</span>
      )}
    </button>
  );
}

export default function SetupScreen() {
  const { state, dispatch } = useDevilsHand();
  const [names, setNames] = useState<[string, string]>([
    state.players[0].name,
    state.players[1].name,
  ]);
  const [settings, setSettings] = useState<Settings>(state.settings);
  const [showRules, setShowRules] = useState(false);

  const canStart = names.every((n) => n.trim().length > 0);

  function setName(i: PlayerId, value: string) {
    setNames((prev) => (i === 0 ? [value, prev[1]] : [prev[0], value]));
  }

  function start() {
    if (!canStart) return;
    dispatch({
      type: 'START_GAME',
      names: [names[0].trim(), names[1].trim()],
      settings,
    });
  }

  return (
    <PageWrap>
      <Eyebrow className="mb-2">2 players &middot; 1 device</Eyebrow>
      <Heading>The final hand</Heading>
      <p className="mb-7 font-body text-sm text-text-mid">
        Hide 8 cards in a row. Bid tokens in secret, win the right to question your rival, and be the
        first to name their whole row.
      </p>

      <Panel>
        <section>
          <p className="mb-3 font-body text-sm font-bold text-text-hi">Players</p>
          <ul className="flex flex-col gap-2.5">
            {([0, 1] as PlayerId[]).map((i) => (
              <li
                key={i}
                className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-3"
              >
                <Avatar name={names[i]} player={i} />
                <label className="sr-only" htmlFor={`dh-player-${i}`}>
                  Player {i + 1} name
                </label>
                <input
                  id={`dh-player-${i}`}
                  type="text"
                  value={names[i]}
                  onChange={(e) => setName(i, e.target.value)}
                  placeholder={`Player ${i + 1}`}
                  maxLength={24}
                  className="min-h-9 min-w-0 flex-1 rounded-lg border border-line bg-deep px-2.5 font-body text-[15px] font-semibold text-text-hi outline-none placeholder:text-text-low focus-visible:border-ember-bright focus-visible:ring-1 focus-visible:ring-ember-bright"
                />
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6">
          <p className="mb-1 font-body text-sm font-bold text-text-hi">Cards</p>
          <p className="mb-3 font-body text-[13px] text-text-mid">
            Playing with real decks? The app still runs the bidding, tokens, questions and guesses.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row" role="radiogroup" aria-label="Card mode">
            <Choice<CardMode>
              value="digital"
              current={settings.mode}
              onPick={(mode) => setSettings((s) => ({ ...s, mode }))}
              title="In the app"
              body="Build your hand on screen. Answers are worked out for you."
            />
            <Choice<CardMode>
              value="physical"
              current={settings.mode}
              onPick={(mode) => setSettings((s) => ({ ...s, mode }))}
              title="Physical decks"
              body="Use 2 real decks. Your rival types in their honest answers."
            />
          </div>
        </section>

        <section className="mt-6">
          <p className="mb-3 font-body text-sm font-bold text-text-hi">Bid timer</p>
          <div className="flex gap-2" role="radiogroup" aria-label="Bid timer">
            <Choice<number>
              value={30}
              current={settings.bidSeconds}
              onPick={(bidSeconds) => setSettings((s) => ({ ...s, bidSeconds }))}
              title="30 sec"
              body="Like the show"
            />
            <Choice<number>
              value={60}
              current={settings.bidSeconds}
              onPick={(bidSeconds) => setSettings((s) => ({ ...s, bidSeconds }))}
              title="60 sec"
            />
            <Choice<number>
              value={0}
              current={settings.bidSeconds}
              onPick={(bidSeconds) => setSettings((s) => ({ ...s, bidSeconds }))}
              title="Off"
            />
          </div>
        </section>

        <section className="mt-6">
          <p className="mb-1 font-body text-sm font-bold text-text-hi">If bids tie</p>
          <p className="mb-3 font-body text-[13px] text-text-mid">
            A deadlock-breaker so a tied round never goes to waste.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row" role="radiogroup" aria-label="Tie rule">
            <Choice<TieRule>
              value="coin"
              current={settings.tieRule}
              onPick={(tieRule) => setSettings((s) => ({ ...s, tieRule }))}
              title="Flip a coin"
              body="The coin decides who gets to act."
            />
            <Choice<TieRule>
              value="nobody"
              current={settings.tieRule}
              onPick={(tieRule) => setSettings((s) => ({ ...s, tieRule }))}
              title="Nobody acts"
              body="Strict rulebook. Tokens are still spent."
            />
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-line bg-surface px-3.5 py-3">
          <button
            type="button"
            onClick={() => setShowRules((v) => !v)}
            aria-expanded={showRules}
            className="flex w-full items-center justify-between text-left font-mono text-[10px] uppercase tracking-wider text-ember-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright"
          >
            How it works
            <span aria-hidden="true">{showRules ? '\u2212' : '+'}</span>
          </button>
          {showRules && (
            <div className="mt-3">
              <RulesContent />
            </div>
          )}
        </section>

        <div className="mt-8">
          <PrimaryButton onClick={start} disabled={!canStart}>
            {settings.mode === 'digital' ? 'Start \u2014 build hands' : 'Start \u2014 first bid'}
          </PrimaryButton>
        </div>
      </Panel>
    </PageWrap>
  );
}
