# Secret Sipper

The party drinking game, as a website. One phone, pass it round, unwrap a card.
Each party gets its own link (`/p/<10 random characters>`) protected by a 4-digit PIN.

It runs on Cloudflare's **free** Workers plan: React for the site, a Hono API on a Worker, and D1 (SQLite) for saved parties.

## Quick start

```bash
npm install
cp .env.example .env.local      # local-only secret
npm run db:migrate:local
npm run dev                      # http://localhost:5173
npm test                         # all BDD scenarios
```

## How the code is organised

```
src/
  shared/party.ts          The API contract both sides use (id format, PIN rules, error shapes)
  client/
    App.tsx, router.ts     Three pages: /  /new  /p/:id
    game/                  The game itself. Pure TypeScript, no React: easy to read and test
      types.ts               the words the game uses (Player, DealtCard, GameState…)
      rules.ts               fixed numbers (min players, how often each kind is dealt…)
      cards.ts, kinds.ts     every card's wording, and each kind's name and sipping rule
      deck.ts                dealing
      game.ts                gameReducer(state, action) → new state
      view.ts, awards.ts     turning state into what's shown on screen
    theme/                 tokens.css (colours, fonts, radii), base.css (animations), papers.css (wrapping paper and ribbons)
    assets/                Static artwork (SVG files), imported like images
    components/            Small reusable pieces, one folder each
      Button/                Button.tsx + Button.css + index.ts, and the same for every component
    screens/               One screen each, built from components. They only take props.
      GameScreen/parts/      pieces used only by that screen live beside it, in their own folders
    sheets/                The menu and help panels
    pages/                 Connect screens to services and the router
    hooks/                 useParty (load, unlock, lock), useAutosave, useCountdown…
    services/              PartyGateway (talks to the API), PartyMemory, Alarm, and a context to swap them
    messages.ts            Every error message players can see, in one place
  worker/
    index.ts, app.ts       Worker entry and wiring (time.ts: hour/day constants)
    parties/               routes.ts (HTTP) → partyService.ts (rules) → ports.ts (interfaces)
    security/              PIN hashing, signed session cookies, random ids
    storage/               D1 implementations of the ports
tests/                     BDD specs: Feature / Scenario, with Given / When / Then steps
migrations/                D1 tables
```

Principles used:
- **One component per folder.** Each folder holds that component's `.tsx`, its `.css` and an `index.ts`. Markup only lives in `.tsx` files; artwork lives in `assets/`.
- **Single responsibility.** Game rules, display, HTTP, storage and security each live in their own module. No component is over ~100 lines.
- **Depend on interfaces.** Screens use `PartyGateway`, not `fetch`. `PartyService` uses `PartyRepository`, `RateLimiter` and `PinHasher`, not D1. Tests pass in fakes.
- **One theme.** Every colour, font, radius and shadow is a CSS variable in `theme/tokens.css`. Components only use those.
- **Behaviour-first tests.** Specs describe what players and hosts experience, e.g. *"after 5 wrong PINs, joining pauses for 15 minutes"*.

## How parties are protected

- The link has 10 random characters (about 800 trillion combinations), so it can't be guessed.
- The link alone isn't enough: every new phone must type the PIN.
- PINs are never stored, only a salted hash mixed with a server-only secret.
- After 5 wrong PINs, joining that party pauses for 15 minutes.
- A phone that typed the right PIN gets a signed, HTTP-only cookie for 30 days. "Lock with PIN" removes it.
- "Finish and delete names" deletes the party. Parties untouched for 30 days are deleted nightly.
- One address can create at most 30 parties an hour.

## Put it live (one time)

```bash
npx cf auth login                               # opens Cloudflare in your browser
npx cf d1 create --name secret-sipper           # copy the "id" it prints
#   paste that id into cloudflare.config.ts (replacing the placeholder id)
npm run db:migrate:remote
npm run deploy                                  # runs the tests, then prints your *.workers.dev address
npx cf workers secrets update SESSION_SECRET    # paste a long random value:
#   node -e "console.log(crypto.randomBytes(32).toString('hex'))"
```

To use your own domain: Cloudflare dashboard → **Workers & Pages → secret-sipper → Settings → Domains & Routes → Add → Custom domain**, e.g. `play.yourdomain.com`. Free for a domain already on Cloudflare.

## Free plan limits (checked Dec 2026)

Workers: 100,000 requests a day. D1: 5 GB, 5 million row reads and 100,000 row writes a day.
A game night is roughly 50 to 150 requests, so that's hundreds of parties a day.
If a limit is hit, the API pauses until midnight UTC. Nothing is ever billed.
