import { randomId } from './random';
import { DEFAULT_PLAYER_SLOTS, MAX_PLAYERS, MIN_PLAYERS } from './rules';
import type { Player, PlayerId } from './types';

export const newPlayer = (): Player => ({ id: randomId(), name: '' });

export const blankPlayers = (count = DEFAULT_PLAYER_SLOTS): Player[] =>
  Array.from({ length: count }, () => newPlayer());

export const canAddPlayer = (players: readonly Player[]) => players.length < MAX_PLAYERS;
/** Drops players from the end, or adds blank ones, to reach `count`. */
export const resizePlayers = (players: readonly Player[], count: number): Player[] =>
  count <= players.length ? players.slice(0, count) : [...players, ...blankPlayers(count - players.length)];

export const canRemovePlayer = (players: readonly Player[]) => players.length > MIN_PLAYERS;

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
