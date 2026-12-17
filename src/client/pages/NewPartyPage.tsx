// Setting up a party: who's playing → mood → PIN. Then the party is created and opened.
import { useState } from 'react';
import { newGame } from '../game/game';
import { blankPlayers } from '../game/players';
import { DEFAULT_SETTINGS } from '../game/rules';
import { navigate, paths } from '../router';
import { MoodScreen } from '../screens/MoodScreen';
import { PinScreen, type PinFeedback } from '../screens/PinScreen';
import { PlayersScreen } from '../screens/PlayersScreen';
import { useServices } from '../services/ServicesContext';

type Step = 'players' | 'mood' | 'pin';

export function NewPartyPage() {
  const { parties, memory, random } = useServices();
  const [step, setStep] = useState<Step>('players');
  const [players, setPlayers] = useState(() => blankPlayers());
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  async function createParty(pin: string): Promise<PinFeedback> {
    const result = await parties.create(pin, newGame(players, settings, random));
    if (result.status === 'ok') {
      memory.remember(result.id);
      navigate(paths.party(result.id), { replace: true });
      return;
    }
    return {
      message: result.status === 'slow_down'
        ? 'Too many new parties from here. Try again in a bit.'
        : "Couldn't reach the game. Check your connection and press Play again.",
    };
  }

  switch (step) {
    case 'players':
      return <PlayersScreen players={players} onChange={setPlayers} onBack={() => navigate(paths.home)} onNext={() => setStep('mood')} />;
    case 'mood':
      return <MoodScreen settings={settings} playerCount={players.length} onChange={setSettings} onBack={() => setStep('players')} onNext={() => setStep('pin')} />;
    case 'pin':
      return <PinScreen mode="create" onSubmit={createParty} onBack={() => setStep('mood')} />;
  }
}
