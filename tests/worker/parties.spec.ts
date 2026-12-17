import { expect } from 'vitest';
import { LOCKOUT_MS, MAX_PIN_ATTEMPTS } from '../../src/shared/party';
import { CREATE_LIMIT_PER_HOUR } from '../../src/worker/parties/partyService';
import { feature, scenario } from '../support/bdd';
import { aPartyService } from '../support/fakes';
import { DAY_MS } from '../../src/worker/time';

const GAME = { players: ['Priya'], position: 0 };

async function aPartyWithPin(pin = '1234') {
  const ctx = aPartyService();
  const created = await ctx.service.create(pin, GAME, 'host');
  if (!created.ok) throw new Error('could not create party');
  return { ...ctx, id: created.id };
}

feature('Creating a party', () => {
  scenario('a host picks a PIN and gets a party id', async () => {
    const { service, parties } = aPartyService();
    const result = await service.create('1234', GAME, 'host');
    expect(result.ok).toBe(true);
    // And the PIN itself is never stored
    const row = [...parties.rows.values()][0];
    expect(JSON.stringify(row)).not.toContain('1234');
  });

  scenario('a PIN must be exactly four digits', async () => {
    const { service } = aPartyService();
    for (const pin of ['123', '12345', 'abcd', 1234]) {
      expect(await service.create(pin, GAME, 'host')).toEqual({ ok: false, reason: 'bad_pin' });
    }
  });

  scenario('the game must be a reasonably small object', async () => {
    const { service } = aPartyService();
    expect(await service.create('1234', [], 'host')).toEqual({ ok: false, reason: 'bad_game' });
    expect(await service.create('1234', { big: 'x'.repeat(70_000) }, 'host')).toEqual({ ok: false, reason: 'bad_game' });
  });

  scenario('one address can only create so many parties an hour', async () => {
    const { service } = aPartyService();
    for (let i = 0; i < CREATE_LIMIT_PER_HOUR; i++) await service.create('1234', GAME, 'spammer');
    expect(await service.create('1234', GAME, 'spammer')).toEqual({ ok: false, reason: 'slow_down' });
    expect((await service.create('1234', GAME, 'someone-else')).ok).toBe(true);
  });
});

feature('Joining a party with its PIN', () => {
  scenario('a friend types the right PIN and gets the game', async () => {
    const { service, id } = await aPartyWithPin('1234');
    expect(await service.join(id, '1234')).toEqual({ ok: true, game: GAME });
  });

  scenario('a wrong PIN says how many tries are left', async () => {
    const { service, id } = await aPartyWithPin('1234');
    expect(await service.join(id, '0000')).toEqual({ ok: false, reason: 'wrong_pin', attemptsLeft: MAX_PIN_ATTEMPTS - 1 });
  });

  scenario(`after ${MAX_PIN_ATTEMPTS} wrong PINs, joining pauses for 15 minutes`, async () => {
    // Given a party
    const { service, id, clock } = await aPartyWithPin('1234');
    // When someone guesses wrong five times
    for (let i = 0; i < MAX_PIN_ATTEMPTS - 1; i++) await service.join(id, '0000');
    expect(await service.join(id, '0000')).toEqual({ ok: false, reason: 'locked_out', waitMs: LOCKOUT_MS });
    // Then even the right PIN is refused for now
    expect((await service.join(id, '1234')).ok).toBe(false);
    // And once the 15 minutes pass, the right PIN works again
    clock.advance(LOCKOUT_MS + 1);
    expect((await service.join(id, '1234')).ok).toBe(true);
  });

  scenario('a right PIN resets the count of wrong ones', async () => {
    const { service, id } = await aPartyWithPin('1234');
    await service.join(id, '0000');
    await service.join(id, '1234');
    expect(await service.join(id, '0000')).toMatchObject({ attemptsLeft: MAX_PIN_ATTEMPTS - 1 });
  });

  scenario('an unknown party is not found', async () => {
    const { service } = aPartyService();
    expect(await service.join('zzzzzzzzzz', '1234')).toEqual({ ok: false, reason: 'not_found' });
  });
});

feature('Saving and cleaning up', () => {
  scenario('progress is saved and loaded back', async () => {
    const { service, id } = await aPartyWithPin();
    expect(await service.saveGame(id, { position: 7 })).toBe('saved');
    expect(await service.open(id, true)).toEqual({ ok: true, game: { position: 7 } });
  });

  scenario('a phone without the PIN only learns that the party is locked', async () => {
    const { service, id } = await aPartyWithPin();
    expect(await service.open(id, false)).toEqual({ ok: false, reason: 'locked', waitMs: 0 });
  });

  scenario('parties untouched for 30 days are deleted overnight', async () => {
    const { service, id, clock } = await aPartyWithPin();
    clock.advance(31 * DAY_MS);
    await service.removeIdleParties();
    expect(await service.open(id, true)).toEqual({ ok: false, reason: 'not_found' });
  });

  scenario('finishing a party deletes it', async () => {
    const { service, id } = await aPartyWithPin();
    await service.remove(id);
    expect(await service.open(id, true)).toEqual({ ok: false, reason: 'not_found' });
  });
});
