// HTTP for parties. Turns requests into PartyService calls and outcomes into responses.
import { Hono, type Context } from 'hono';
import { isPartyId, type ApiError } from '../../shared/party';
import type { PartySessions } from '../security/session';
import type { PartyService } from './partyService';

export type PartyRouteDeps = { service: PartyService; sessions: PartySessions };
type Env = { Variables: { deps: PartyRouteDeps } };

const fail = (c: Context, body: ApiError, status: 400 | 401 | 403 | 404 | 429) => c.json(body, status);
const readJson = async (c: Context): Promise<Record<string, unknown>> => c.req.json<Record<string, unknown>>().catch(() => ({}));

export function partyRoutes(getDeps: (c: Context) => PartyRouteDeps) {
  const app = new Hono<Env>();

  app.use('*', async (c, next) => {
    c.set('deps', getDeps(c));
    await next();
  });

  // Junk ids never reach the database.
  app.use('/:id/*', async (c, next) => (isPartyId(c.req.param('id') ?? '') ? next() : fail(c, { error: 'not_found' }, 404)));
  app.use('/:id', async (c, next) => (isPartyId(c.req.param('id') ?? '') ? next() : fail(c, { error: 'not_found' }, 404)));

  /** Only phones that typed the PIN may read or change a party. */
  const requireSession = async (c: Context<Env>, id: string) => c.var.deps.sessions.has(c, id);

  app.post('/', async (c) => {
    const { service, sessions } = c.var.deps;
    const body = await readJson(c);
    const outcome = await service.create(body.pin, body.game, c.req.header('cf-connecting-ip') ?? 'local');
    if (!outcome.ok) return fail(c, { error: outcome.reason }, outcome.reason === 'slow_down' ? 429 : 400);
    await sessions.grant(c, outcome.id);
    return c.json({ id: outcome.id }, 201);
  });

  app.get('/:id', async (c) => {
    const id = c.req.param('id');
    const { service } = c.var.deps;
    const waitMs = await service.lockedFor(id);
    if (waitMs === null) return fail(c, { error: 'not_found' }, 404);
    if (!(await requireSession(c, id))) return fail(c, { error: 'locked', waitMs }, 401);
    return c.json({ game: await service.load(id) });
  });

  app.post('/:id/join', async (c) => {
    const id = c.req.param('id');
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

  app.put('/:id/game', async (c) => {
    const id = c.req.param('id');
    if (!(await requireSession(c, id))) return fail(c, { error: 'locked', waitMs: 0 }, 401);
    const result = await c.var.deps.service.saveGame(id, (await readJson(c)).game);
    if (result === 'bad_game') return fail(c, { error: 'bad_game' }, 400);
    if (result === 'not_found') return fail(c, { error: 'not_found' }, 404);
    return c.json({ ok: true });
  });

  app.post('/:id/lock', (c) => {
    c.var.deps.sessions.revoke(c, c.req.param('id'));
    return c.json({ ok: true });
  });

  app.delete('/:id', async (c) => {
    const id = c.req.param('id');
    if (!(await requireSession(c, id))) return fail(c, { error: 'locked', waitMs: 0 }, 401);
    await c.var.deps.service.remove(id);
    c.var.deps.sessions.revoke(c, id);
    return c.json({ ok: true });
  });

  return app;
}
