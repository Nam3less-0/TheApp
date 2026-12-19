import { QUESTIONS, QUESTION_GROUPS } from '../questions';
import { REFILL_TOKENS, RED_LIGHT_AT, START_TOKENS } from '../reducer';

const h = 'mb-1 font-mono text-[10px] uppercase tracking-wider text-ember-bright';
const p = 'font-body text-[13px] leading-snug text-text-mid';

export function RulesContent() {
  return (
    <div className="flex flex-col gap-4">
      <section>
        <p className={h}>The hand</p>
        <p className={p}>
          Each player holds a secret row of 8 cards from a 52-card deck (positions 1&ndash;8, left to
          right). A=1, 2&ndash;10 face value, J=11, Q=12, K=13. Cards of the same suit must climb
          strictly left to right; different suits have no restriction.
        </p>
      </section>
      <section>
        <p className={h}>Tokens &amp; bidding</p>
        <p className={p}>
          Both start with {START_TOKENS} tokens. Every round both players secretly wager any number of
          tokens. The higher bid wins the right to act, and every wagered token is spent either way.
          At {RED_LIGHT_AT} tokens or fewer your red light turns on (exact counts stay hidden). After
          each round both players get +{REFILL_TOKENS}.
        </p>
      </section>
      <section>
        <p className={h}>Tied bid</p>
        <p className={p}>
          If both bid the same, a coin flip decides who acts &mdash; or nobody acts, depending on the
          setting you chose.
        </p>
      </section>
      <section>
        <p className={h}>Winning the bid</p>
        <p className={p}>
          <span className="font-semibold text-text-hi">Question:</span> ask one of the 11 fixed
          questions; the opponent must answer truthfully.{' '}
          <span className="font-semibold text-text-hi">Truth:</span> name all 8 ranks in order. Get
          them all right and you win instantly. Get any wrong and you only hear &ldquo;incorrect&rdquo;.
        </p>
      </section>
      <section>
        <p className={h}>The 11 questions</p>
        <ul className="flex flex-col gap-2">
          {QUESTION_GROUPS.map((group) => (
            <li key={group}>
              <p className="mb-0.5 font-body text-[12px] font-bold text-text-hi">{group}</p>
              <ul className="flex flex-col gap-0.5">
                {QUESTIONS.filter((q) => q.group === group).map((q) => (
                  <li key={q.id} className={p}>
                    &middot; {q.title}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
