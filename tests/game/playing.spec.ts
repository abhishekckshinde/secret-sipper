import { expect } from 'vitest';
import { currentCard, gameReducer } from '../../src/client/game/game';
import { seededRandom } from '../../src/client/game/random';
import { activeRule, describeCard, progressLabel } from '../../src/client/game/view';
import { feature, scenario } from '../support/bdd';
import { aGameWithDeck } from '../support/builders';

const play = gameReducer;

feature('Playing a card', () => {
  scenario('unwrapping a normal card opens it', () => {
    // Given a wrapped "never have I ever" card
    const game = aGameWithDeck([{ kind: 'never', index: 0 }, { kind: 'likely', index: 0 }]);
    // When it's unwrapped
    const opened = play(game, { type: 'unwrap' });
    // Then its words are shown with the sipping rule
    expect(opened.phase).toBe('open');
    expect(describeCard(opened)).toMatchObject({ heading: 'Never have I ever', text: '…regifted a box of Diwali sweets.', howToSip: 'Sip if you have.' });
  });

  scenario('a secret mission stays hidden until its player asks to see it', () => {
    const game = play(aGameWithDeck([{ kind: 'mission', index: 0, to: 'p1' }]), { type: 'unwrap' });
    expect(game.phase).toBe('hidden');
    expect(describeCard(game).forName).toBe('Arjun');
    expect(play(game, { type: 'revealMission' }).phase).toBe('open');
  });

  scenario('a trick question reveals its answer', () => {
    const game = play(aGameWithDeck([{ kind: 'trick', index: 0 }]), { type: 'unwrap' });
    const answered = play(game, { type: 'showAnswer' });
    expect(describeCard(answered).answer).toBe('All 12 of them.');
    expect(describeCard(answered).howToSip).toMatch(/First one right/);
  });

  scenario('completing a dare counts it and moves on, with confetti', () => {
    const game = play(aGameWithDeck([{ kind: 'dare', index: 0, to: 'p2' }, { kind: 'never', index: 1 }]), { type: 'unwrap' });
    const after = play(game, { type: 'completeDare' });
    expect(after.dares).toEqual({ p2: 1 });
    expect(after.position).toBe(1);
    expect(after.phase).toBe('wrapped');
    expect(after.cheers).toBe(game.cheers + 1);
  });

  scenario('swapping gives a different card of the same kind', () => {
    const game = play(aGameWithDeck([{ kind: 'truth', index: 0, to: 'p0' }]), { type: 'unwrap' });
    const swapped = gameReducer(game, { type: 'swap' }, seededRandom(9));
    expect(currentCard(swapped).kind).toBe('truth');
    expect(currentCard(swapped).index).not.toBe(0);
    expect(swapped.swaps).toBe(1);
  });

  scenario('a house rule stays on screen for the next four cards', () => {
    const deck = [{ kind: 'rule' as const, index: 0 }, ...Array.from({ length: 5 }, (_, i) => ({ kind: 'never' as const, index: i }))];
    let game = aGameWithDeck(deck);
    const rules: (string | null)[] = [];
    for (let i = 0; i < 5; i++) { game = play(game, { type: 'next' }); rules.push(activeRule(game)); }
    expect(rules.slice(0, 4).every(Boolean)).toBe(true);
    expect(rules[4]).toBeNull();
  });

  scenario('the last card leads to the awards', () => {
    const game = play(aGameWithDeck([{ kind: 'never', index: 0 }]), { type: 'unwrap' });
    expect(play(game, { type: 'next' }).finished).toBe(true);
  });
});

feature('Gift time', () => {
  const giftFor = (to: string) => play(aGameWithDeck([{ kind: 'gift', to }, { kind: 'never', index: 0 }]), { type: 'unwrap' });

  scenario('a right guess busts the giver', () => {
    // Given Priya is opening her gift
    let game = giftFor('p0');
    expect(game.phase).toBe('guess');
    // When she guesses Meera, and Meera owns up
    game = play(game, { type: 'guessGiver', guess: 'p2' });
    game = play(game, { type: 'revealGiver', giver: 'p2' });
    // Then Meera drinks
    expect(describeCard(game)).toMatchObject({ text: 'Busted! It was Meera.', howToSip: 'Meera takes 2 sips.' });
  });

  scenario('a wrong guess means the recipient drinks', () => {
    let game = play(giftFor('p0'), { type: 'guessGiver', guess: 'p2' });
    game = play(game, { type: 'revealGiver', giver: 'p3' });
    expect(describeCard(game)).toMatchObject({ text: 'Fooled you! It was Imran all along.', howToSip: 'Priya takes 2 sips.' });
  });

  scenario('nobody owns up', () => {
    let game = play(giftFor('p0'), { type: 'guessGiver', guess: 'p1' });
    game = play(game, { type: 'revealGiver', giver: null });
    expect(describeCard(game)).toMatchObject({ text: 'The mystery lives on.', howToSip: 'Everyone takes a sip.' });
  });

  scenario('progress counts gifts rather than cards', () => {
    const game = aGameWithDeck([{ kind: 'never', index: 0 }, { kind: 'gift', to: 'p0' }, { kind: 'gift', to: 'p1' }]);
    expect(progressLabel(game)).toBe('Gift 1 of 2');
  });
});
