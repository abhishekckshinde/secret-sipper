import type { PartyRecord, PartyRepository } from '../parties/ports';

type Row = { id: string; pin_salt: string; pin_hash: string; game: string; fails: number; locked_until: number; updated_at: number };

const toRecord = (r: Row): PartyRecord => ({
  id: r.id, pinSalt: r.pin_salt, pinHash: r.pin_hash, game: r.game,
  failedAttempts: r.fails, lockedUntil: r.locked_until, updatedAt: r.updated_at,
});

/** Parties stored in Cloudflare D1. */
export class D1PartyRepository implements PartyRepository {
  constructor(private readonly db: D1Database) {}

  async find(id: string) {
    const row = await this.db.prepare('SELECT * FROM parties WHERE id = ?').bind(id).first<Row>();
    return row ? toRecord(row) : null;
  }

  async insert(p: PartyRecord & { createdAt: number }) {
    await this.db
      .prepare('INSERT INTO parties (id, pin_salt, pin_hash, game, fails, locked_until, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(p.id, p.pinSalt, p.pinHash, p.game, p.failedAttempts, p.lockedUntil, p.createdAt, p.updatedAt)
      .run();
  }

  async saveGame(id: string, game: string, at: number) {
    const result = await this.db.prepare('UPDATE parties SET game = ?, updated_at = ? WHERE id = ?').bind(game, at, id).run();
    return result.meta.changes > 0;
  }

  async recordFailedAttempt(id: string, failedAttempts: number, lockedUntil: number) {
    await this.db.prepare('UPDATE parties SET fails = ?, locked_until = ? WHERE id = ?').bind(failedAttempts, lockedUntil, id).run();
  }

  async clearFailedAttempts(id: string) {
    await this.db.prepare('UPDATE parties SET fails = 0 WHERE id = ?').bind(id).run();
  }

  async remove(id: string) {
    await this.db.prepare('DELETE FROM parties WHERE id = ?').bind(id).run();
  }

  async removeIdleSince(at: number) {
    await this.db.prepare('DELETE FROM parties WHERE updated_at < ?').bind(at).run();
  }
}
