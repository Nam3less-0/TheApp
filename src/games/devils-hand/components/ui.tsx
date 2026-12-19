import { useEffect, useState, type ReactNode } from 'react';
import { EMBER_GRADIENT, PLAYER_GRADIENT, getInitials } from '../theme';
import type { PlayerId } from '../types';

const RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-bright focus-visible:ring-offset-2 focus-visible:ring-offset-void';

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-[16px] border border-line p-4 sm:p-[18px] ${className}`}
      style={{ background: 'linear-gradient(165deg, #222428, #1A1C20 75%)' }}
    >
      {children}
    </div>
  );
}

export function PageWrap({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-[560px] px-4 py-6 sm:px-5 sm:py-7">{children}</div>;
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`font-mono text-[11px] uppercase tracking-[0.18em] text-ember-bright ${className}`}
    >
      {children}
    </p>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return (
    <h1 className="mb-2 font-display text-[24px] font-extrabold tracking-[-0.5px] text-text-hi sm:text-[28px]">
      {children}
    </h1>
  );
}

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export function PrimaryButton({ children, onClick, disabled, className = '' }: ButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-xl border-none px-4 py-4 font-body text-[15px] font-bold text-void transition-opacity ${RING} disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      style={{ background: EMBER_GRADIENT }}
    >
      {children}
    </button>
  );
}

export function GhostButton({ children, onClick, disabled, className = '' }: ButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line px-4 py-2.5 font-body text-sm font-semibold text-text-mid transition-colors hover:border-line-bright hover:text-text-hi ${RING} disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

/** Two-tap button for actions that can't be undone. */
export function ConfirmButton({
  label,
  confirmLabel,
  onConfirm,
  disabled,
}: {
  label: string;
  confirmLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [armed, setArmed] = useState(false);

  if (!armed) {
    return (
      <PrimaryButton disabled={disabled} onClick={() => setArmed(true)}>
        {label}
      </PrimaryButton>
    );
  }
  return (
    <div className="rounded-xl border border-ember/50 bg-ember-dim/20 p-3">
      <p className="mb-3 text-center font-body text-[13px] font-semibold text-text-hi">
        {confirmLabel}
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <GhostButton onClick={() => setArmed(false)}>Not yet</GhostButton>
        <PrimaryButton className="!py-2.5" onClick={onConfirm}>
          Confirm
        </PrimaryButton>
      </div>
    </div>
  );
}

export function Avatar({
  name,
  player,
  size = 'md',
}: {
  name: string;
  player: PlayerId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const sizes = {
    sm: 'h-6 w-6 text-[10px]',
    md: 'h-9 w-9 text-[13px]',
    lg: 'h-12 w-12 text-base',
    xl: 'h-20 w-20 text-2xl',
  };
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full font-display font-bold text-void ${sizes[size]}`}
      style={{ background: PLAYER_GRADIENT[player] }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}

export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-void/80 backdrop-blur-sm sm:items-center sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88svh] w-full max-w-[560px] overflow-y-auto rounded-t-[20px] border border-line-bright p-5 sm:rounded-[20px]"
        style={{ background: 'linear-gradient(165deg, #222428, #131417 80%)' }}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-text-hi">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border border-line text-text-mid hover:border-line-bright hover:text-text-hi ${RING}`}
            aria-label="Close"
          >
            &#10005;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PassGate({
  player,
  name,
  title,
  note,
  buttonLabel,
  onReady,
}: {
  player: PlayerId;
  name: string;
  title: string;
  note?: string;
  buttonLabel?: string;
  onReady: () => void;
}) {
  return (
    <PageWrap>
      <Panel>
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <Avatar name={name} player={player} size="xl" />
          <div>
            <Eyebrow className="mb-2">{title}</Eyebrow>
            <p className="font-display text-2xl font-extrabold text-text-hi">{name}</p>
          </div>
          <p className="max-w-[34ch] font-body text-sm text-text-mid">
            {note ?? 'Hand the device over. Everyone else, look away.'}
          </p>
          <PrimaryButton onClick={onReady} className="mt-2">
            {buttonLabel ?? `I'm ${name}`}
          </PrimaryButton>
        </div>
      </Panel>
    </PageWrap>
  );
}

export function RedLight({ on, className = '' }: { on: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider ${
        on ? 'text-crimson-bright' : 'text-text-low'
      } ${className}`}
      title={on ? 'Red light: 5 tokens or fewer' : 'Red light off'}
    >
      <span
        className="h-2.5 w-2.5 rounded-full"
        style={{
          background: on ? '#D6294A' : '#2A2D33',
          boxShadow: on ? '0 0 10px 2px rgba(214,41,74,0.7)' : 'none',
        }}
        aria-hidden="true"
      />
      {on ? 'Red light' : 'Clear'}
    </span>
  );
}
