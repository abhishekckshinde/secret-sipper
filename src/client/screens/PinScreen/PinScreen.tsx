import { useState } from 'react';
import { BackButton } from '../../components/BackButton';
import { Button } from '../../components/Button';
import { PinPad } from '../../components/PinPad';
import { PageTitle } from '../../components/PageTitle';
import { Screen } from '../../components/Screen';
import { useSecondsUntil } from '../../hooks/useSecondsUntil';
import { PIN_LENGTH } from '../../../shared/party';
import './PinScreen.css';

/** What the parent says after a PIN is submitted: nothing (success) or a message to show. */
export type PinFeedback = { message: string; lockedUntil?: number } | void;

type Props = {
  mode: 'create' | 'unlock';
  lockedUntil?: number;
  onSubmit: (pin: string) => Promise<PinFeedback>;
  onBack: () => void;
  onForgot?: () => void;
};

const COPY = {
  create: { title: 'Pick a party PIN', hint: 'Friends joining from the party link will need it, and so will you if the game is locked or the page reloads.' },
  unlock: { title: 'Enter party PIN', hint: 'The 4 digits your host picked.' },
};

function waitMessage(seconds: number) {
  return `Too many tries. Wait ${seconds > 90 ? `${Math.ceil(seconds / 60)} minutes` : `${seconds} seconds`}.`;
}

/** Choose a PIN for a new party, or type one to get into an existing party. */
export function PinScreen({ mode, lockedUntil = 0, onSubmit, onBack, onForgot }: Props) {
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [shakes, setShakes] = useState(0);
  const [lockoutFromTry, setLockoutFromTry] = useState(0);
  const wait = useSecondsUntil(Math.max(lockedUntil, lockoutFromTry));
  const unlocking = mode === 'unlock';

  async function submit(value: string) {
    setBusy(true);
    const feedback = await onSubmit(value);
    setBusy(false);
    if (!feedback) return;
    setPin('');
    setMessage(feedback.message);
    if (feedback.lockedUntil) setLockoutFromTry(feedback.lockedUntil);
    if (feedback.message && unlocking) setShakes((n) => n + 1);
  }

  function addDigit(digit: string) {
    if (pin.length >= PIN_LENGTH || wait > 0) return;
    const next = pin + digit;
    setPin(next);
    setMessage('');
    if (unlocking && next.length === PIN_LENGTH) void submit(next);
  }

  const text = wait > 0 ? waitMessage(wait) : busy && !unlocking ? 'Setting up your party…' : message || COPY[mode].hint;

  return (
    <Screen>
      <BackButton onClick={onBack} />
      <PageTitle>{COPY[mode].title}</PageTitle>
      <p className="pin-screen__text" aria-live="polite">{text}</p>
      <PinPad
        pin={pin}
        hidden={unlocking}
        shakeKey={shakes}
        disabled={busy || wait > 0}
        onDigit={addDigit}
        onDelete={() => setPin(pin.slice(0, -1))}
        action={unlocking ? undefined : { label: 'Play', ariaLabel: 'Start playing', disabled: busy || pin.length < PIN_LENGTH, onPress: () => void submit(pin) }}
      />
      {onForgot && <Button variant="link" onClick={onForgot}>Forgot it? Start a new party</Button>}
    </Screen>
  );
}
