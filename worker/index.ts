/**
 * The only server code. Cloudflare routes /api/* here (wrangler.jsonc,
 * run_worker_first); every other path is a static file from out/ and never
 * reaches this Worker, so pages cost nothing against the free request quota.
 */
import type { CardRow } from '../src/lib/cards.ts';

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  DECK_LIMITER: RateLimit;
}

/** Edge cache for the deck. Admin saves (stage 2) purge it; until then it ages out. */
const DECK_TTL_SECONDS = 3600;

const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  });

async function deck(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405, { allow: 'GET' });

  // Per-IP limit before any cache or DB work, so a flood stays cheap.
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const { success } = await env.DECK_LIMITER.limit({ key: ip });
  if (!success) return json({ error: 'Too many requests' }, 429, { 'retry-after': '60' });

  const cache = caches.default;
  const key = new Request(new URL('/api/deck', request.url).toString(), { method: 'GET' });
  const hit = await cache.match(key);
  if (hit) return hit;

  const { results } = await env.DB.prepare(
    `SELECT id, kind, text, level, answer, seconds
       FROM cards
      WHERE active = 1 AND pack IS NULL
      ORDER BY kind, id`
  ).all<CardRow>();

  const response = json({ cards: results }, 200, {
    // Browsers revalidate after 5 minutes; the edge keeps it for an hour.
    'cache-control': `public, max-age=300, s-maxage=${DECK_TTL_SECONDS}`,
  });
  ctx.waitUntil(cache.put(key, response.clone()));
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
