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
- `worker/index.ts`: `GET /api/deck` (active free cards, edge-cached for 5 minutes, 60 requests a minute per IPv4 address or IPv6 /64). `wrangler.jsonc` routes only `/api/*` through the Worker, so pages never use the daily request quota.

## Deploy

Live at https://secretsipper.abhishekshinde.dev, with cards in the `secret-sipper` D1 database.

- Release: `npx wrangler login` once per machine, then `npm run deploy`.
- Card changes: add to the end of a list in `src/lib/fallbackDeck.ts`, then `npm run db:seed:remote`.
  They are live within about 10 minutes (edge and browser caches).
- Security headers come from `scripts/headers.ts`, which `npm run build` runs last. The script policy
  blocks third-party scripts, so analytics or ads need their origin added there first.
- `wrangler.jsonc` needs both the custom domain and the route: the zone has a wildcard route to
  the portfolio that would otherwise answer on this address.
