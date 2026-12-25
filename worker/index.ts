/**
 * The only server code. Cloudflare routes /api/* here (wrangler.jsonc,
 * run_worker_first); every other path is a static file from out/ and never
 * reaches this Worker, so pages cost nothing against the free request quota.
 */
import type { CardRow } from '../src/lib/cards.ts';
import { clientKey } from '../src/lib/clientKey.ts';

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  DECK_LIMITER: RateLimit;
}

/** Edge cache for the deck: short, so new cards show up within minutes of a seed. */
const DECK_TTL_SECONDS = 300;

const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
      'cross-origin-resource-policy': 'same-origin',
      ...headers,
    },
  });

async function deck(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405, { allow: 'GET' });

  // Per-IP limit before any cache or DB work, so a flood stays cheap.
  const key = clientKey(request.headers.get('cf-connecting-ip'));
  const { success } = await env.DECK_LIMITER.limit({ key });
  if (!success) return json({ error: 'Too many requests' }, 429, { 'retry-after': '60' });

  const cache = caches.default;
  // The TTL is part of the key, so changing it never serves a copy stored under the old one.
  const cacheKey = new Request(
    new URL(`/api/deck?ttl=${DECK_TTL_SECONDS}`, request.url).toString(),
    {
      method: 'GET',
    }
  );
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  const { results } = await env.DB.prepare(
    `SELECT id, kind, text, level, answer, seconds
       FROM cards
      WHERE active = 1 AND pack IS NULL
      ORDER BY kind, id`
  ).all<CardRow>();

  const response = json({ cards: results }, 200, {
    // Browsers and the edge both keep it for 5 minutes.
    'cache-control': `public, max-age=300, s-maxage=${DECK_TTL_SECONDS}`,
  });
  ctx.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const { pathname } = new URL(request.url);
    try {
      if (pathname === '/api/deck') return await deck(request, env, ctx);
      if (pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404);
      return env.ASSETS.fetch(request);
    } catch (error) {
      console.error('api error', pathname, error);
      return json({ error: 'Something went wrong' }, 500);
    }
  },
} satisfies ExportedHandler<Env>;
