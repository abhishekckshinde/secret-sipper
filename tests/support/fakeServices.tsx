// A fake server and memory for UI specs.
import type { ReactNode } from 'react';
import { vi } from 'vitest';
import { seededRandom } from '../../src/client/game/random';
import type { GameState } from '../../src/client/game/types';
import type { PartyGateway } from '../../src/client/services/partyGateway';
import { ServicesProvider } from '../../src/client/services/ServicesContext';

export function fakeServer(start: { pin?: string; game?: GameState; signedIn?: boolean } = {}) {
  const state = { pin: start.pin ?? '1234', game: start.game, signedIn: start.signedIn ?? false, saves: [] as GameState[] };
  const gateway: PartyGateway = {
    create: vi.fn(async (pin, game) => { Object.assign(state, { pin, game, signedIn: true }); return { status: 'ok' as const, id: 'abcdefghjk' }; }),
    load: vi.fn(async () => (!state.game ? { status: 'missing' as const } : state.signedIn ? { status: 'ok' as const, game: state.game } : { status: 'locked' as const, waitMs: 0 })),
    join: vi.fn(async (_id, pin) => {
      if (pin !== state.pin) return { status: 'wrong_pin' as const, attemptsLeft: 4 };
      state.signedIn = true;
      return { status: 'ok' as const, game: state.game! };
    }),
    save: vi.fn(async (_id, game) => { state.saves.push(game); state.game = game; }),
    saveOnExit: vi.fn(),
    lock: vi.fn(async () => { state.signedIn = false; }),
    remove: vi.fn(async () => { state.game = undefined; }),
  };
  return { state, gateway };
}

export function withServices(gateway: PartyGateway, children: ReactNode) {
  const memory = { last: vi.fn(() => null), remember: vi.fn(), forget: vi.fn() };
  const alarm = { prepare: vi.fn(), ring: vi.fn() };
  return <ServicesProvider value={{ parties: gateway, memory, alarm, random: seededRandom(7) }}>{children}</ServicesProvider>;
}
