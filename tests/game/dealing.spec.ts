import { expect } from 'vitest';
import { CARDS } from '../../src/client/game/cards';
import { dealDeck } from '../../src/client/game/deck';
import { seededRandom } from '../../src/client/game/random';
import { PERSONAL_KINDS } from '../../src/client/game/rules';
import { feature, scenario } from '../support/bdd';
import { settings } from '../support/builders';

const ids = ['a', 'b', 'c', 'd', 'e', 'f'];

feature('Dealing the deck', () => {
  scenario('with gifts on, everyone gets exactly one gift after their cards', () => {
    // Given six players and 3 cards between gifts
    const deck = dealDeck(ids, settings({ cardsPerTurn: 3, gifts: true }), seededRandom(1));
    // Then each player has one gift
    const gifts = deck.filter((c) => c.kind === 'gift').map((c) => c.to);
    expect(gifts.sort()).toEqual(ids);
    // And there are 3 cards before every gift
    const playable = deck.filter((c) => c.kind !== 'water' && c.kind !== 'gift');
    expect(playable).toHaveLength(ids.length * 3);
  });

  scenario('with gifts off, there are no gift cards', () => {
    const deck = dealDeck(ids, settings({ gifts: false, cardsPerTurn: 2 }), seededRandom(2));
    expect(deck.some((c) => c.kind === 'gift')).toBe(false);
    expect(deck.filter((c) => c.kind !== 'water')).toHaveLength(ids.length * 2);
  });

  scenario('a water break comes before every third turn', () => {
    const deck = dealDeck(ids, settings({ gifts: true, cardsPerTurn: 2 }), seededRandom(3));
    expect(deck.filter((c) => c.kind === 'water')).toHaveLength(1);
  });

  scenario('the Mild level never deals a cheeky card', () => {
    for (let seed = 0; seed < 20; seed++) {
      const deck = dealDeck(ids, settings({ level: 'mild', cardsPerTurn: 4 }), seededRandom(seed));
      for (const card of deck) {
        if (card.kind === 'gift') continue;
        expect(CARDS[card.kind][card.index!].cheeky).toBeUndefined();
      }
    }
  });

  scenario('the same kind of card never comes up twice in a row', () => {
    const deck = dealDeck(ids, settings({ gifts: false, cardsPerTurn: 4 }), seededRandom(5));
    deck.slice(1).forEach((card, i) => expect(card.kind).not.toBe(deck[i].kind));
  });

  scenario('personal cards are addressed to a player, the rest are for everyone', () => {
    const deck = dealDeck(ids, settings(), seededRandom(6));
    for (const card of deck) {
      if (card.kind === 'gift') continue;
      expect(!!card.to).toBe(PERSONAL_KINDS.has(card.kind));
    }
  });
});
