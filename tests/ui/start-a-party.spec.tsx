// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect } from 'vitest';
import { App } from '../../src/client/App';
import { feature, scenario } from '../support/bdd';
import { fakeServer, withServices } from '../support/fakeServices';

const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() => history.replaceState(null, '', '/'));

feature('Starting a party', () => {
  scenario('the host names players, picks a mood and a PIN, and lands in their party', async () => {
    // Given the home page
    const server = fakeServer();
    render(withServices(server.gateway, <App />));

    // When the host starts a party and names four players
    await press('Start a party');
    await press('One player fewer');
    await press('One player fewer');
    for (const [i, name] of ['Priya', 'Arjun', 'Meera', 'Imran'].entries()) {
      await userEvent.type(screen.getByLabelText(`Name of player ${i + 1}`), name);
    }
    await press('Next');

    // And keeps it mild, with no gift swap
    await press(/^Mild/);
    await userEvent.click(screen.getByRole('switch', { name: /Mystery gift swap/ }));
    expect(screen.getByText('12 cards to play, plus water breaks.')).toBeInTheDocument();
    await press('Next');

    // And picks the PIN 2580
    for (const d of '2580') await press(d);
    await press('Start playing');

    // Then the party is created with those choices and opened at its own link
    expect(server.gateway.create).toHaveBeenCalledOnce();
    expect(server.state.game).toMatchObject({ settings: { level: 'mild', gifts: false, cardsPerTurn: 3 } });
    expect(server.state.game!.players.map((p) => p.name)).toEqual(['Priya', 'Arjun', 'Meera', 'Imran']);
    expect(location.pathname).toBe('/p/abcdefghjk');
    expect(await screen.findByText('Card 1 of 13')).toBeInTheDocument();
  });

  scenario('the Play key stays off until four digits are in', async () => {
    render(withServices(fakeServer().gateway, <App />));
    await press('Start a party');
    await press('Next');
    await press('Next');
    expect(screen.getByRole('button', { name: 'Start playing' })).toBeDisabled();
    for (const d of '123') await press(d);
    expect(screen.getByRole('button', { name: 'Start playing' })).toBeDisabled();
    await press('4');
    expect(screen.getByRole('button', { name: 'Start playing' })).toBeEnabled();
  });
});
