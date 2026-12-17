// In-memory stand-ins for D1 and friends, so the party rules can be tested quickly.
import type { PartyRecord, PartyRepository, RateLimiter } from '../../src/worker/parties/ports';
import { PartyService } from '../../src/worker/parties/partyService';
import { pepperedSha256 } from '../../src/worker/security/pin';

export class MemoryParties implements PartyRepository {
  rows = new Map<string, PartyRecord & { createdAt: number }>();
  async find(id: string) { return this.rows.get(id) ?? null; }
  async insert(p: PartyRecord & { createdAt: number }) { this.rows.set(p.id, { ...p }); }
  async saveGame(id: string, game: string, at: number) {
    const row = this.rows.get(id);
    if (!row) return false;
    Object.assign(row, { game, updatedAt: at });
    return true;
  }
  async recordFailedAttempt(id: string, failedAttempts: number, lockedUntil: number) { Object.assign(this.rows.get(id)!, { failedAttempts, lockedUntil }); }
  async clearFailedAttempts(id: string) { this.rows.get(id)!.failedAttempts = 0; }
  async remove(id: string) { this.rows.delete(id); }
  async removeIdleSince(at: number) { for (const [id, r] of this.rows) if (r.updatedAt < at) this.rows.delete(id); }
}

export class CountingLimiter implements RateLimiter {
  counts = new Map<string, number>();
  async allow(key: string, limit: number) {
    const n = (this.counts.get(key) ?? 0) + 1;
    this.counts.set(key, n);
    return n <= limit;
  }
}

export class FakeClock {
  constructor(public now = 1_000_000) {}
  read = () => this.now;
  advance(ms: number) { this.now += ms; }
}

let nextId = 0;
export function aPartyService() {
  const parties = new MemoryParties();
  const clock = new FakeClock();
  const service = new PartyService({
    parties,
    limiter: new CountingLimiter(),
    hasher: pepperedSha256('test-pepper'),
    clock: clock.read,
    newId: (length) => String(nextId++).padStart(length, 'a').replace(/[^a-z2-9]/g, 'b'),
  });
  return { service, parties, clock };
}
