# Secret Sipper

The one-phone party drinking game. Static Next.js 15 site plus one Cloudflare
Worker for `/api/*`, with the question bank in D1. Architecture and the build
stages: the "Drinking game hosting plan" doc.

Same stack and conventions as `../portfolio-web` (static export, Tailwind 4
tokens in one `@theme` block, no hardcoded colours, jsx-a11y as errors).

## Commands

```
npm run dev          # http://localhost:3000, UI only; plays the bundled deck
npm run build        # static export to out/
npm run preview      # wrangler dev: out/ + the Worker + local D1, http://localhost:8787
npm run typecheck    # app and worker
npm run lint
npm test
```

`npm run preview` serves `out/` as it was when it started: after a rebuild,
restart it, or the page fails with a ChunkLoadError on the new chunk names.

First local run of the Worker needs the local database:

```
npm run db:migrate:local
npm run db:seed:local
```

## How it fits together

- `src/lib/game.ts`: every game rule as a pure function, unit-tested with a seeded random source.
- `src/lib/fallbackDeck.ts`: the design's cards. It seeds D1 (`scripts/seed-sql.ts`) and is the deck the game plays if `/api/deck` is unreachable.
- `src/components/useParty.ts`: state, timers and saving. The party is saved in the phone's localStorage only; names never reach the server.
- `worker/index.ts`: `GET /api/deck` (active free cards, edge-cached for an hour, 60 requests a minute per IP). `wrangler.jsonc` routes only `/api/*` through the Worker, so pages never use the daily request quota.

## First deploy

1. `npx wrangler login`
2. `npx wrangler d1 create secret-sipper` and paste the printed id into `wrangler.jsonc`.
3. `npm run db:migrate:remote && npm run db:seed:remote`
4. `npm run deploy`
5. In the Cloudflare dashboard, turn on Bot Fight Mode for the zone.
