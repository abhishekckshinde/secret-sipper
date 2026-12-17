import type { RateLimiter } from '../parties/ports';

/** Counts actions per key in fixed time windows, stored in D1. */
export class D1RateLimiter implements RateLimiter {
  constructor(private readonly db: D1Database, private readonly now: () => number = Date.now) {}

  async allow(key: string, limit: number, windowMs: number) {
    // One statement: start a new window if the old one ended, otherwise count one more.
    const windowStart = this.now() - windowMs;
    const row = await this.db
      .prepare(`INSERT INTO throttle (key, count, window_start) VALUES (?1, 1, ?2)
        ON CONFLICT(key) DO UPDATE SET
          count = CASE WHEN window_start < ?3 THEN 1 ELSE count + 1 END,
          window_start = CASE WHEN window_start < ?3 THEN excluded.window_start ELSE window_start END
        RETURNING count`)
      .bind(key, this.now(), windowStart)
      .first<{ count: number }>();
    return (row?.count ?? 1) <= limit;
  }

  /** Drops counters from windows that ended before `at`. */
  async forgetBefore(at: number) {
    await this.db.prepare('DELETE FROM throttle WHERE window_start < ?').bind(at).run();
  }
}
