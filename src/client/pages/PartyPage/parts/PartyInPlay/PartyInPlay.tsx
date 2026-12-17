// The game in progress: plays cards, saves as it goes, and shows the menu and awards.
import { useReducer, useState } from 'react';
import { Confetti } from '../../../../components/Confetti';
import { awardsFor } from '../../../../game/awards';
import { gameReducer, type GameAction } from '../../../../game/game';
import type { GameState } from '../../../../game/types';
import { useAutosave } from '../../../../hooks/useAutosave';
import { navigate, paths } from '../../../../router';
import { EndScreen } from '../../../../screens/EndScreen';
import { GameScreen } from '../../../../screens/GameScreen';
import { useServices } from '../../../../services/ServicesContext';
import { HelpSheet } from '../../../../sheets/HelpSheet';
import { PartyMenu } from '../../../../sheets/PartyMenu';

type InPlayProps = { id: string; initial: GameState; onLock: () => Promise<void>; onRemove: () => Promise<void> };

export function PartyInPlay({ id, initial, onLock, onRemove }: InPlayProps) {
  const { random } = useServices();
  const [game, dispatch] = useReducer((s: GameState, a: GameAction) => gameReducer(s, a, random), initial);
  const [sheet, setSheet] = useState<'menu' | 'help' | null>(null);
  const [timerCheers, setTimerCheers] = useState(0);
  const saveNow = useAutosave(id, game);

  async function lockParty() {
    await saveNow();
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
          onEnd={() => { dispatch({ type: 'finish' }); setSheet(null); }}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'help' && <HelpSheet onClose={() => setSheet(null)} />}
      <Confetti trigger={game.cheers + timerCheers} />
    </>
  );
}
