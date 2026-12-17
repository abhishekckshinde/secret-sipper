// The rules for parties: creating, joining with a PIN, saving, deleting.
// Knows nothing about HTTP or D1; those are passed in.
import { LOCKOUT_MS, MAX_GAME_BYTES, MAX_PIN_ATTEMPTS, PARTY_ID_LENGTH, isPin } from '../../shared/party';
import { constantTimeEqual } from '../security/pin';
import type { Clock, IdGenerator, PartyRepository, PinHasher, RateLimiter } from './ports';

export const CREATE_LIMIT_PER_HOUR = 30;
export const IDLE_PARTY_DAYS = 30;
const HOUR = 3_600_000;
const DAY = 86_400_000;

export type CreateOutcome = { ok: true; id: string } | { ok: false; reason: 'bad_pin' | 'bad_game' | 'slow_down' };
export type JoinOutcome =
  | { ok: true; game: unknown }
  | { ok: false; reason: 'not_found' }
  | { ok: false; reason: 'bad_pin' }
  | { ok: false; reason: 'wrong_pin'; attemptsLeft: number }
  | { ok: false; reason: 'locked_out'; waitMs: number };

type Deps = { parties: PartyRepository; limiter: RateLimiter; hasher: PinHasher; clock: Clock; newId: IdGenerator };

/** Accepts a plain object that fits in the size limit; returns it as JSON. */
export function serialiseGame(game: unknown): string | null {
  if (!game || typeof game !== 'object' || Array.isArray(game)) return null;
  const json = JSON.stringify(game);
  return json.length <= MAX_GAME_BYTES ? json : null;
}

const parseGame = (json: string) => { try { return JSON.parse(json); } catch { return {}; } };

export class PartyService {
  constructor(private readonly deps: Deps) {}

  async create(pin: unknown, game: unknown, requester: string): Promise<CreateOutcome> {
    const { parties, limiter, hasher, clock, newId } = this.deps;
    if (typeof pin !== 'string' || !isPin(pin)) return { ok: false, reason: 'bad_pin' };
    const json = serialiseGame(game);
    if (!json) return { ok: false, reason: 'bad_game' };
    if (!(await limiter.allow(`create:${requester}`, CREATE_LIMIT_PER_HOUR, HOUR))) return { ok: false, reason: 'slow_down' };

    const id = newId(PARTY_ID_LENGTH);
    const pinSalt = newId(16);
    const now = clock();
    await parties.insert({ id, pinSalt, pinHash: await hasher.hash(pin, pinSalt), game: json, failedAttempts: 0, lockedUntil: 0, createdAt: now, updatedAt: now });
    return { ok: true, id };
  }

  /** How long joining is paused for, or null if the party doesn't exist. */
  async lockedFor(id: string): Promise<number | null> {
    const party = await this.deps.parties.find(id);
    return party ? Math.max(0, party.lockedUntil - this.deps.clock()) : null;
  }

  async load(id: string): Promise<unknown | null> {
    const party = await this.deps.parties.find(id);
    return party ? parseGame(party.game) : null;
  }

  async join(id: string, pin: unknown): Promise<JoinOutcome> {
    const { parties, hasher, clock } = this.deps;
    const party = await parties.find(id);
    if (!party) return { ok: false, reason: 'not_found' };

    const now = clock();
    if (party.lockedUntil > now) return { ok: false, reason: 'locked_out', waitMs: party.lockedUntil - now };
    if (typeof pin !== 'string' || !isPin(pin)) return { ok: false, reason: 'bad_pin' };

    if (constantTimeEqual(await hasher.hash(pin, party.pinSalt), party.pinHash)) {
      if (party.failedAttempts) await parties.clearFailedAttempts(id);
      return { ok: true, game: parseGame(party.game) };
    }

    const failed = party.failedAttempts + 1;
    if (failed >= MAX_PIN_ATTEMPTS) {
      await parties.recordFailedAttempt(id, 0, now + LOCKOUT_MS);
      return { ok: false, reason: 'locked_out', waitMs: LOCKOUT_MS };
    }
    await parties.recordFailedAttempt(id, failed, 0);
    return { ok: false, reason: 'wrong_pin', attemptsLeft: MAX_PIN_ATTEMPTS - failed };
  }

  /** False if the game is invalid or the party is gone. */
  async saveGame(id: string, game: unknown): Promise<'saved' | 'bad_game' | 'not_found'> {
    const json = serialiseGame(game);
    if (!json) return 'bad_game';
    return (await this.deps.parties.saveGame(id, json, this.deps.clock())) ? 'saved' : 'not_found';
  }

  remove(id: string) {
    return this.deps.parties.remove(id);
  }

  /** Nightly: delete parties nobody has touched for a while. */
  removeIdleParties() {
    return this.deps.parties.removeIdleSince(this.deps.clock() - IDLE_PARTY_DAYS * DAY);
  }
}
