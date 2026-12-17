// Cloudflare Worker entry: the API, plus a nightly clean-up.
import { createApp, partyServiceFor, type Env } from './app';
import { D1RateLimiter } from './storage/d1RateLimiter';

const app = createApp();
const DAY = 86_400_000;

export default {
  fetch: app.fetch,
  async scheduled(_event: ScheduledController, env: Env) {
    await partyServiceFor(env).removeIdleParties();
    await new D1RateLimiter(env.DB).forgetBefore(Date.now() - DAY);
  },
} satisfies ExportedHandler<Env>;
