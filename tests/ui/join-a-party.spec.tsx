// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect } from 'vitest';
import { App } from '../../src/client/App';
import { feature, scenario } from '../support/bdd';
import { aGameWithDeck } from '../support/builders';
import { fakeServer, withServices } from '../support/fakeServices';

const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));
const PARTY = '/p/abcdefghjk';

beforeEach(() => history.replaceState(null, '', PARTY));

feature('Joining a party from its link', () => {
  scenario('a friend opens the link and is asked for the PIN', async () => {
    const server = fakeServer({ game: aGameWithDeck([{ kind: 'never', index: 0 }]) });
    render(withServices(server.gateway, <App />));
    expect(await screen.findByText('Enter party PIN')).toBeInTheDocument();
  });

  scenario('the right PIN opens the game', async () => {
    const server = fakeServer({ pin: '1234', game: aGameWithDeck([{ kind: 'never', index: 0 }, { kind: 'gift', to: 'p0' }]) });
    render(withServices(server.gateway, <App />));
    await screen.findByText('Enter party PIN');
    for (const d of '1234') await press(d);
    expect(await screen.findByText('Gift 1 of 1')).toBeInTheDocument();
  });

  scenario('a wrong PIN says so and clears the boxes', async () => {
    const server = fakeServer({ pin: '1234', game: aGameWithDeck([{ kind: 'never', index: 0 }]) });
    render(withServices(server.gateway, <App />));
    await screen.findByText('Enter party PIN');
    for (const d of '9999') await press(d);
    expect(await screen.findByText("That's not it. 4 tries left.")).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete last digit' })).toBeDisabled();
  });

  scenario('an ended party sends you home with a note', async () => {
    render(withServices(fakeServer().gateway, <App />));
    expect(await screen.findByText('That party has ended or the link is wrong.')).toBeInTheDocument();
  });
});

feature('Playing at the table', () => {
  scenario('unwrapping a card shows it, and the game is saved as you go', async () => {
    // Given a signed-in phone at a party
    const server = fakeServer({ signedIn: true, game: aGameWithDeck([{ kind: 'never', index: 0 }, { kind: 'likely', index: 0 }]) });
    render(withServices(server.gateway, <App />));

    // When the first card is unwrapped
    await userEvent.click(await screen.findByRole('button', { name: /Tap to unwrap/ }));

    // Then its words show
    expect(await screen.findByText('…regifted a box of Diwali sweets.')).toBeInTheDocument();
    await press('Next card');
    expect(await screen.findByRole('button', { name: /Most likely to/ })).toBeInTheDocument();

    // And the change is saved shortly after
    await new Promise((r) => setTimeout(r, 800));
    expect(server.state.saves.at(-1)).toMatchObject({ position: 1 });
  });

  scenario('locking the phone asks for the PIN again', async () => {
    const server = fakeServer({ signedIn: true, game: aGameWithDeck([{ kind: 'never', index: 0 }]) });
    render(withServices(server.gateway, <App />));
    await userEvent.click(await screen.findByRole('button', { name: 'Menu' }));
    await press('Lock with PIN');
    expect(await screen.findByText('Enter party PIN')).toBeInTheDocument();
    expect(server.gateway.lock).toHaveBeenCalled();
  });
});

feature('Confetti', () => {
  scenario('reopening a party does not replay old celebrations', async () => {
    const game = { ...aGameWithDeck([{ kind: 'never', index: 0 }]), cheers: 3 };
    const { container } = render(withServices(fakeServer({ signedIn: true, game }).gateway, <App />));
    await screen.findByRole('button', { name: /Tap to unwrap/ });
    expect(container.querySelector('.confetti')).toBeNull();
  });
});
