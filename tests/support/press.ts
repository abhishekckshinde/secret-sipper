import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/** Taps the button with this accessible name. */
export const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));
