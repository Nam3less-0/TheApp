import type { PlayerId } from './types';

export const EMBER_GRADIENT = 'linear-gradient(180deg, #E07A5F, #C2533B 55%, #7A3526)';

export const PLAYER_COLOR: Record<PlayerId, string> = {
  0: '#E07A5F',
  1: '#6FA8DC',
};

export const PLAYER_GRADIENT: Record<PlayerId, string> = {
  0: 'linear-gradient(165deg, #E07A5F, #7A3526)',
  1: 'linear-gradient(165deg, #6FA8DC, #2E4F6E)',
};

export function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '?';
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return trimmed.slice(0, 2).toUpperCase();
}
