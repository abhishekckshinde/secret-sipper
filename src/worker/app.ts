// Wires real services together. Swap any of them in tests.
import { Hono } from 'hono';
import { PartyService } from './parties/partyService';
import { partyRoutes } from './parties/routes';
import { randomReadableId } from './security/ids';
import { pepperedSha256 } from './security/pin';
import { PartySessions } from './security/session';
import { D1PartyRepository } from './storage/d1PartyRepository';
import { D1RateLimiter } from './storage/d1RateLimiter';

export type Env = { DB: D1Database; SESSION_SECRET: string };

export function partyServiceFor(env: Env) {
  return new PartyService({
    parties: new D1PartyRepository(env.DB),
    limiter: new D1RateLimiter(env.DB),
    hasher: pepperedSha256(env.SESSION_SECRET),
    clock: Date.now,
    newId: randomReadableId,
  });
}

export function createApp() {
  const app = new Hono<{ Bindings: Env }>();
  app.route('/api/parties', partyRoutes((c) => ({
    service: partyServiceFor(c.env as Env),
    sessions: new PartySessions((c.env as Env).SESSION_SECRET),
  })));
  app.all('/api/*', (c) => c.json({ error: 'not_found' }, 404));
  return app;
}
