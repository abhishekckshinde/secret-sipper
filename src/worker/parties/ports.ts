// What the party service needs from the outside world. Real versions use D1 and Web Crypto;
// tests pass in-memory ones.

export type PartyRecord = {
  id: string;
  pinSalt: string;
  pinHash: string;
  game: string;
  failedAttempts: number;
  lockedUntil: number;
  updatedAt: number;
};

export interface PartyRepository {
  find(id: string): Promise<PartyRecord | null>;
  insert(party: PartyRecord & { createdAt: number }): Promise<void>;
  saveGame(id: string, game: string, at: number): Promise<boolean>;
  recordFailedAttempt(id: string, failedAttempts: number, lockedUntil: number): Promise<void>;
  clearFailedAttempts(id: string): Promise<void>;
  remove(id: string): Promise<void>;
  removeIdleSince(at: number): Promise<void>;
}

export interface RateLimiter {
  /** True if this key may act again within the window. */
  allow(key: string, limit: number, windowMs: number): Promise<boolean>;
}

export interface PinHasher {
  hash(pin: string, salt: string): Promise<string>;
}

export type Clock = () => number;
export type IdGenerator = (length: number) => string;
