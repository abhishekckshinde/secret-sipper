// Cloudflare Worker entry: the API, plus a nightly clean-up.
import { createApp, partyServiceFor, type Env } from './app';
import { D1RateLimiter } from './storage/d1RateLimiter';
import { DAY_MS } from './time';

const app = createApp();

export default {
  fetch: app.fetch,
  async scheduled(_event: ScheduledController, env: Env) {
    await Promise.all([
      partyServiceFor(env).removeIdleParties(),
      new D1RateLimiter(env.DB).forgetBefore(Date.now() - DAY_MS),
    ]);
  },
} satisfies ExportedHandler<Env>;
