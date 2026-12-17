// HTTP for parties. Turns requests into PartyService calls and outcomes into responses.
import { Hono, type Context, type Next } from 'hono';
import { isPartyId, type ApiError } from '../../shared/party';
import type { PartySessions } from '../security/session';
import type { PartyService } from './partyService';

export type PartyRouteDeps = { service: PartyService; sessions: PartySessions };
type Env = { Variables: { deps: PartyRouteDeps } };

const fail = (c: Context, body: ApiError, status: 400 | 401 | 403 | 404 | 429) => c.json(body, status);
/** The party id from the URL; already checked by `validId`. */
const partyId = (c: Context) => c.req.param('id') ?? '';
const readJson = async (c: Context): Promise<Record<string, unknown>> => c.req.json<Record<string, unknown>>().catch(() => ({}));

export function partyRoutes(getDeps: (c: Context) => PartyRouteDeps) {
  const app = new Hono<Env>();

  app.use('*', async (c, next) => {
    c.set('deps', getDeps(c));
    await next();
  });

  // Junk ids never reach the database.
  const validId = async (c: Context<Env>, next: Next) => (isPartyId(partyId(c)) ? next() : fail(c, { error: 'not_found' }, 404));
  app.use('/:id', validId);
  app.use('/:id/*', validId);

  /** Only phones that typed the PIN may change a party. */
  const sessionRequired = async (c: Context<Env>, next: Next) =>
    (await c.var.deps.sessions.has(c, partyId(c))) ? next() : fail(c, { error: 'locked', waitMs: 0 }, 401);

  app.post('/', async (c) => {
    const { service, sessions } = c.var.deps;
    const body = await readJson(c);
    const outcome = await service.create(body.pin, body.game, c.req.header('cf-connecting-ip') ?? 'local');
    if (!outcome.ok) return fail(c, { error: outcome.reason }, outcome.reason === 'slow_down' ? 429 : 400);
    await sessions.grant(c, outcome.id);
    return c.json({ id: outcome.id }, 201);
  });

  app.get('/:id', async (c) => {
    const id = partyId(c);
    const { service, sessions } = c.var.deps;
    const outcome = await service.open(id, await sessions.has(c, id));
    if (outcome.ok) return c.json({ game: outcome.game });
    if (outcome.reason === 'not_found') return fail(c, { error: 'not_found' }, 404);
    return fail(c, { error: 'locked', waitMs: outcome.waitMs }, 401);
  });

  app.post('/:id/join', async (c) => {
    const id = partyId(c);
    const { service, sessions } = c.var.deps;
    const outcome = await service.join(id, (await readJson(c)).pin);
    if (outcome.ok) {
      await sessions.grant(c, id);
      return c.json({ game: outcome.game });
    }
    switch (outcome.reason) {
      case 'not_found': return fail(c, { error: 'not_found' }, 404);
      case 'bad_pin': return fail(c, { error: 'bad_pin' }, 400);
      case 'wrong_pin': return fail(c, { error: 'wrong_pin', attemptsLeft: outcome.attemptsLeft }, 403);
      case 'locked_out': return fail(c, { error: 'locked_out', waitMs: outcome.waitMs }, 429);
    }
  });

  app.put('/:id/game', sessionRequired, async (c) => {
    const result = await c.var.deps.service.saveGame(partyId(c), (await readJson(c)).game);
    if (result === 'bad_game') return fail(c, { error: 'bad_game' }, 400);
    if (result === 'not_found') return fail(c, { error: 'not_found' }, 404);
    return c.json({ ok: true });
  });

  app.post('/:id/lock', (c) => {
    c.var.deps.sessions.revoke(c, partyId(c));
    return c.json({ ok: true });
  });

  app.delete('/:id', sessionRequired, async (c) => {
    const id = partyId(c);
    await c.var.deps.service.remove(id);
    c.var.deps.sessions.revoke(c, id);
    return c.json({ ok: true });
  });

  return app;
}
