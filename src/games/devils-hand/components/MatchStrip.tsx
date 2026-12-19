import { useState } from 'react';
import { useDevilsHand } from '../context';
import { isRedLight } from '../reducer';
import type { PlayerId } from '../types';
import { Avatar, RedLight, Sheet } from './ui';
import { RulesContent } from './RulesContent';

/** Public status bar: who's playing, the red lights, and the rules. Token counts stay private. */
export default function MatchStrip() {
  const { state } = useDevilsHand();
  const [rulesOpen, setRulesOpen] = useState(false);

  return (
    <>
      <div className="mx-auto max-w-[560px] px-4 pt-4 sm:px-5">
        <div
          className="flex items-center gap-2 rounded-2xl border border-line px-3 py-2.5"
          style={{ background: 'linear-gradient(165deg, #222428, #1A1C20 75%)' }}
        >
          {([0, 1] as PlayerId[]).map((id) => {
            const p = state.players[id];
            return (
              <div key={id} className="flex min-w-0 flex-1 items-center gap-2">
                <Avatar name={p.name} player={id} size="sm" />
                <div className="min-w-0">
                  <p className="truncate font-body text-[12px] font-bold leading-tight text-text-hi">
                    {p.name}
                  </p>
                  <RedLight on={isRedLight(p.tokens)} />
                </div>
              </div>
            );
          })}
          <div className="flex shrink-0 items-center gap-2 border-l border-line pl-2.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-text-mid">
              R{state.round}
            </span>
            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              aria-label="Rules"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-line-bright font-display text-xs font-bold text-text-mid hover:text-text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright"
            >
              ?
            </button>
          </div>
        </div>
      </div>
      {rulesOpen && (
        <Sheet title="Rules" onClose={() => setRulesOpen(false)}>
          <RulesContent />
        </Sheet>
      )}
    </>
  );
}
