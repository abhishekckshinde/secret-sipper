// A party at /p/<id>: asks for the PIN if this phone isn't in yet, then plays.
import { useReducer, useState } from 'react';
import { Confetti } from '../components/Confetti';
import { awardsFor } from '../game/awards';
import { gameReducer, type GameAction } from '../game/game';
import type { GameState } from '../game/types';
import { useAutosave, useParty } from '../hooks/useParty';
import { navigate, paths } from '../router';
import { EndScreen } from '../screens/EndScreen';
import { GameScreen } from '../screens/game/GameScreen';
import { LoadingScreen } from '../screens/LoadingScreen';
import { PinScreen } from '../screens/PinScreen';
import { useServices } from '../services/ServicesContext';
import { HelpSheet } from '../sheets/HelpSheet';
import { PartyMenu } from '../sheets/PartyMenu';
import { HomePage } from './HomePage';

export function PartyPage({ id }: { id: string }) {
  const { party, unlock, lock, remove } = useParty(id);

  switch (party.status) {
    case 'loading':
      return <LoadingScreen />;
    case 'locked':
      return (
        <PinScreen
          mode="unlock"
          lockedUntil={party.lockedUntil}
          onSubmit={async (pin) => { const r = await unlock(pin); if (!r.ok) return r; }}
          onBack={() => navigate(paths.home)}
          onForgot={() => navigate(paths.newParty)}
        />
      );
    case 'missing':
      return <HomePage notice="That party has ended or the link is wrong." />;
    case 'offline':
      return <HomePage notice="Couldn't reach the game. Check your connection and try again." />;
    case 'ready':
      return <PartyInPlay key={id} id={id} initial={party.game} onLock={lock} onRemove={remove} />;
  }
}

type InPlayProps = { id: string; initial: GameState; onLock: () => Promise<void>; onRemove: () => Promise<void> };

function PartyInPlay({ id, initial, onLock, onRemove }: InPlayProps) {
  const { random, parties } = useServices();
  const [game, dispatch] = useReducer((s: GameState, a: GameAction) => gameReducer(s, a, random), initial);
  const [sheet, setSheet] = useState<'menu' | 'help' | null>(null);
  const [timerCheers, setTimerCheers] = useState(0);
  useAutosave(id, game);

  const act = (action: GameAction) => { dispatch(action); setSheet(null); };

  async function lockParty() {
    await parties.save(id, game);
    await onLock();
  }

  async function finishAndDelete() {
    await onRemove();
    navigate(paths.home);
  }

  return (
    <>
      {game.finished
        ? <EndScreen awards={awardsFor(game)} onPlayAgain={() => dispatch({ type: 'playAgain' })} onFinish={finishAndDelete} />
        : <GameScreen game={game} dispatch={dispatch} onOpenMenu={() => setSheet('menu')} onCelebrate={() => setTimerCheers((n) => n + 1)} />}

      {sheet === 'menu' && (
        <PartyMenu
          players={game.players}
          link={location.origin + paths.party(id)}
          onAddPlayer={(name) => dispatch({ type: 'addPlayer', name })}
          onRemovePlayer={(playerId) => dispatch({ type: 'removePlayer', id: playerId })}
          onLock={lockParty}
          onHelp={() => setSheet('help')}
          onEnd={() => act({ type: 'finish' })}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'help' && <HelpSheet onClose={() => setSheet(null)} />}
      <Confetti trigger={game.cheers + timerCheers} />
    </>
  );
}
