// The contract between the website and the API. Both sides import this file.

/** Party ids: 10 characters, no look-alikes (0/o, 1/l/i), so they can be read out loud. */
export const PARTY_ID_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
export const PARTY_ID_LENGTH = 10;
export const isPartyId = (value: string) => new RegExp(`^[${PARTY_ID_ALPHABET}]{${PARTY_ID_LENGTH}}$`).test(value);

export const isPin = (value: string) => /^\d{4}$/.test(value);

/** Wrong PINs allowed before joining pauses. */
export const MAX_PIN_ATTEMPTS = 5;
export const LOCKOUT_MS = 15 * 60_000;

/** Biggest saved game the API accepts. */
export const MAX_GAME_BYTES = 64 * 1024;

export type ApiError =
  | { error: 'not_found' }
  | { error: 'locked'; waitMs: number }
  | { error: 'wrong_pin'; attemptsLeft: number }
  | { error: 'locked_out'; waitMs: number }
  | { error: 'bad_pin' | 'bad_game' | 'slow_down' };

export type SavedGameResponse = { game: unknown };
export type CreatedResponse = { id: string };
