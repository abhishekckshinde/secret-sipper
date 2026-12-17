// The contract between the website and the API. Both sides import this file.

/** Party ids: 10 characters, no look-alikes (0/o, 1/l/i), so they can be read out loud. */
export const PARTY_ID_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
export const PARTY_ID_LENGTH = 10;
const PARTY_ID_PATTERN = new RegExp(`^[${PARTY_ID_ALPHABET}]{${PARTY_ID_LENGTH}}$`);
export const isPartyId = (value: string) => PARTY_ID_PATTERN.test(value);

/** PINs are short digits so they're easy to share across a table. */
export const PIN_LENGTH = 4;
const PIN_PATTERN = new RegExp(`^\\d{${PIN_LENGTH}}$`);
export const isPin = (value: string) => PIN_PATTERN.test(value);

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
