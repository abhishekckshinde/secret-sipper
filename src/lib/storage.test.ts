import { describe, expect, it } from 'vitest';

import { looksSaved } from './storage';

const party = {
  v: 3,
  screen: 'game',
  players: ['a', 'b', 'c'].map((id) => ({ id, name: id })),
  settings: { level: 'mild', gap: 3, gifts: true },
  deck: [{ kind: 'gift', to: 'a' }],
  pos: 0,
  phase: 'wrapped',
  guess: null,
  results: [],
  dares: {},
};

describe('looksSaved', () => {
  it('accepts a real saved party', () => {
    expect(looksSaved(party)).toBe(true);
  });

  it.each([
    ['nothing', null],
    ['an old version', { ...party, v: 2 }],
    ['no settings', { ...party, settings: undefined }],
    ['a broken player', { ...party, players: [null, null, null] }],
    ['a name that is not text', { ...party, players: [{ id: 'a', name: {} }] }],
    ['an unknown card kind', { ...party, deck: [{ kind: 'nope' }] }],
    ['a card with no text', { ...party, deck: [{ kind: 'dare', card: { id: 'x' } }] }],
    ['an unknown phase', { ...party, phase: 'nope' }],
    ['no results', { ...party, results: undefined }],
    ['no dares', { ...party, dares: null }],
    ['a position past the end', { ...party, pos: 1 }],
    ['a fractional position', { ...party, pos: 0.5 }],
  ])('rejects %s, which would crash the game on every resume', (_, value) => {
    expect(looksSaved(value)).toBe(false);
  });
});
