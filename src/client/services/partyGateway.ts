// How the website saves and loads parties. Screens depend on this interface, not on fetch.
import type { ApiError } from '../../shared/party';
import type { GameState } from '../game/types';

export type LoadResult =
  | { status: 'ok'; game: GameState }
  | { status: 'locked'; waitMs: number }
  | { status: 'missing' }
  | { status: 'offline' };

export type JoinResult =
  | { status: 'ok'; game: GameState }
  | { status: 'wrong_pin'; attemptsLeft: number }
  | { status: 'locked_out'; waitMs: number }
  | { status: 'missing' }
  | { status: 'offline' };

export type CreateResult = { status: 'ok'; id: string } | { status: 'slow_down' } | { status: 'offline' };

export interface PartyGateway {
  create(pin: string, game: GameState): Promise<CreateResult>;
  load(id: string): Promise<LoadResult>;
  join(id: string, pin: string): Promise<JoinResult>;
  save(id: string, game: GameState): Promise<void>;
  /** Best-effort save that survives the page closing. */
  saveOnExit(id: string, game: GameState): void;
  lock(id: string): Promise<void>;
  remove(id: string): Promise<void>;
}

type Reply = { ok: boolean; status: number; body: any };

async function request(method: string, url: string, body?: unknown): Promise<Reply | null> {
  try {
    const res = await fetch(url, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { ok: res.ok, status: res.status, body: await res.json().catch(() => ({})) };
  } catch {
    return null;
  }
}

const partyUrl = (id: string, action = '') => `/api/parties/${id}${action && '/' + action}`;

/** Talks to the Cloudflare Worker over HTTP. */
export const httpPartyGateway: PartyGateway = {
  async create(pin, game) {
    const r = await request('POST', '/api/parties', { pin, game });
    if (!r) return { status: 'offline' };
    if (r.ok) return { status: 'ok', id: r.body.id };
    return r.status === 429 ? { status: 'slow_down' } : { status: 'offline' };
  },

  async load(id) {
    const r = await request('GET', partyUrl(id));
    if (!r) return { status: 'offline' };
    if (r.ok) return { status: 'ok', game: r.body.game };
    const err = r.body as ApiError;
    if (err.error === 'locked') return { status: 'locked', waitMs: err.waitMs };
    return r.status === 404 ? { status: 'missing' } : { status: 'offline' };
  },

  async join(id, pin) {
    const r = await request('POST', partyUrl(id, 'join'), { pin });
    if (!r) return { status: 'offline' };
    if (r.ok) return { status: 'ok', game: r.body.game };
    const err = r.body as ApiError;
    if (err.error === 'wrong_pin') return { status: 'wrong_pin', attemptsLeft: err.attemptsLeft };
    if (err.error === 'locked_out') return { status: 'locked_out', waitMs: err.waitMs };
    return r.status === 404 ? { status: 'missing' } : { status: 'offline' };
  },

  async save(id, game) { await request('PUT', partyUrl(id, 'game'), { game }); },

  saveOnExit(id, game) {
    const body = JSON.stringify({ game });
    fetch(partyUrl(id, 'game'), { method: 'PUT', headers: { 'content-type': 'application/json' }, body, keepalive: body.length < 60_000, credentials: 'same-origin' }).catch(() => {});
  },

  async lock(id) { await request('POST', partyUrl(id, 'lock')); },
  async remove(id) { await request('DELETE', partyUrl(id)); },
};
