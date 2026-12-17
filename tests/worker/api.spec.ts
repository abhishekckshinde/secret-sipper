import { expect } from 'vitest';
import { Hono } from 'hono';
import { partyRoutes } from '../../src/worker/parties/routes';
import { PartySessions } from '../../src/worker/security/session';
import { feature, scenario } from '../support/bdd';
import { aPartyService } from '../support/fakes';

function anApi() {
  const { service } = aPartyService();
  const app = new Hono().route('/api/parties', partyRoutes(() => ({ service, sessions: new PartySessions('test-secret') })));
  const call = (method: string, path: string, body?: unknown, cookie?: string) =>
    app.request(path, {
      method,
      headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  return { call };
}

const cookieFrom = (res: Response) => (res.headers.get('set-cookie') ?? '').split(';')[0];

feature('Party API', () => {
  scenario('the host is signed in to the party they create', async () => {
    const api = anApi();
    const created = await api.call('POST', '/api/parties', { pin: '1234', game: { position: 0 } });
    expect(created.status).toBe(201);
    const { id } = await created.json() as { id: string };
    const loaded = await api.call('GET', `/api/parties/${id}`, undefined, cookieFrom(created));
    expect(await loaded.json()).toEqual({ game: { position: 0 } });
  });

  scenario('a phone without the PIN sees the party as locked', async () => {
    const api = anApi();
    const { id } = await (await api.call('POST', '/api/parties', { pin: '1234', game: {} })).json() as { id: string };
    const res = await api.call('GET', `/api/parties/${id}`);
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'locked', waitMs: 0 });
  });

  scenario('a friend joins with the PIN and can then save', async () => {
    const api = anApi();
    const { id } = await (await api.call('POST', '/api/parties', { pin: '1234', game: {} })).json() as { id: string };
    const joined = await api.call('POST', `/api/parties/${id}/join`, { pin: '1234' });
    expect(joined.status).toBe(200);
    const saved = await api.call('PUT', `/api/parties/${id}/game`, { game: { position: 3 } }, cookieFrom(joined));
    expect(saved.status).toBe(200);
  });

  scenario('saving without the PIN is refused', async () => {
    const api = anApi();
    const { id } = await (await api.call('POST', '/api/parties', { pin: '1234', game: {} })).json() as { id: string };
    expect((await api.call('PUT', `/api/parties/${id}/game`, { game: {} })).status).toBe(401);
  });

  scenario('a forged cookie is ignored', async () => {
    const api = anApi();
    const { id } = await (await api.call('POST', '/api/parties', { pin: '1234', game: {} })).json() as { id: string };
    const res = await api.call('GET', `/api/parties/${id}`, undefined, `ss_${id}=9999999999999.fake`);
    expect(res.status).toBe(401);
  });

  scenario('malformed party links are not found', async () => {
    const api = anApi();
    expect((await api.call('GET', '/api/parties/NOT-A-PARTY')).status).toBe(404);
  });
});
