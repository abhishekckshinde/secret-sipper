// "This phone typed the right PIN": a signed, HTTP-only cookie per party.
import type { Context } from 'hono';
import { DAY_MS } from '../time';
import { deleteCookie, getSignedCookie, setSignedCookie } from 'hono/cookie';

const SESSION_DAYS = 30;
const cookieName = (partyId: string) => `ss_${partyId}`;

export class PartySessions {
  constructor(private readonly secret: string, private readonly now: () => number = Date.now) {}

  async grant(c: Context, partyId: string) {
    const expires = this.now() + SESSION_DAYS * DAY_MS;
    await setSignedCookie(c, cookieName(partyId), String(expires), this.secret, {
      httpOnly: true,
      secure: new URL(c.req.url).protocol === 'https:',
      sameSite: 'Lax',
      path: '/',
      maxAge: SESSION_DAYS * DAY_MS / 1000,
    });
  }

  async has(c: Context, partyId: string) {
    const value = await getSignedCookie(c, this.secret, cookieName(partyId));
    return typeof value === 'string' && Number(value) > this.now();
  }

  revoke(c: Context, partyId: string) {
    deleteCookie(c, cookieName(partyId), { path: '/' });
  }
}
