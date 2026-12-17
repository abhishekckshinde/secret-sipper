import type { RateLimiter } from '../parties/ports';

/** Counts actions per key in fixed time windows, stored in D1. */
export class D1RateLimiter implements RateLimiter {
  constructor(private readonly db: D1Database, private readonly now: () => number = Date.now) {}

  async allow(key: string, limit: number, windowMs: number) {
    const now = this.now();
    const row = await this.db.prepare('SELECT count, window_start FROM throttle WHERE key = ?').bind(key).first<{ count: number; window_start: number }>();
    if (!row || now - row.window_start > windowMs) {
      await this.db.prepare('INSERT OR REPLACE INTO throttle (key, count, window_start) VALUES (?, 1, ?)').bind(key, now).run();
      return true;
    }
    if (row.count >= limit) return false;
    await this.db.prepare('UPDATE throttle SET count = count + 1 WHERE key = ?').bind(key).run();
    return true;
  }

  /** Drops counters from windows that ended before `at`. */
  async forgetBefore(at: number) {
    await this.db.prepare('DELETE FROM throttle WHERE window_start < ?').bind(at).run();
  }
}
