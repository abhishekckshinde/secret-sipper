import { randomId } from './random';
import { DEFAULT_PLAYER_SLOTS } from './rules';
import type { Player, PlayerId, Random } from './types';

export const newPlayer = (random?: Random): Player => ({ id: randomId(random), name: '' });

export const blankPlayers = (count = DEFAULT_PLAYER_SLOTS, random?: Random): Player[] =>
  Array.from({ length: count }, () => newPlayer(random));

/** Fills empty names ("Player 3") and numbers duplicates ("Sam", "Sam 2"). */
export function withFinalNames(players: Player[]): Player[] {
  const seen: Record<string, number> = {};
  return players.map((player, i) => {
    let name = player.name.trim() || `Player ${i + 1}`;
    const key = name.toLowerCase();
    seen[key] = (seen[key] ?? 0) + 1;
    if (seen[key] > 1) name += ` ${seen[key]}`;
    return { ...player, name };
  });
}

export const nameOf = (players: Player[], id: PlayerId | null | undefined) =>
  players.find((p) => p.id === id)?.name ?? 'Someone';
