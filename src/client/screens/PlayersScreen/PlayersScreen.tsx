import { BackButton } from '../../components/BackButton';
import { Button } from '../../components/Button';
import { CrossIcon } from '../../components/CrossIcon';
import { PageTitle } from '../../components/PageTitle';
import { Screen } from '../../components/Screen';
import { Stepper } from '../../components/Stepper';
import { TextField } from '../../components/TextField';
import { canRemovePlayer, resizePlayers } from '../../game/players';
import { MAX_PLAYERS, MIN_PLAYERS, NAME_MAX_LENGTH } from '../../game/rules';
import type { Player } from '../../game/types';
import './PlayersScreen.css';

type Props = { players: Player[]; onChange: (players: Player[]) => void; onBack: () => void; onNext: () => void };

export function PlayersScreen({ players, onChange, onBack, onNext }: Props) {
  const canRemove = canRemovePlayer(players);

  const resize = (count: number) => onChange(resizePlayers(players, count));
  const rename = (id: string, name: string) => onChange(players.map((p) => (p.id === id ? { ...p, name } : p)));
  const remove = (id: string) => canRemove && onChange(players.filter((p) => p.id !== id));

  return (
    <Screen footer={<Button size="lg" onClick={onNext}>Next</Button>}>
      <BackButton onClick={onBack} />
      <PageTitle>Who's playing?</PageTitle>
      <Stepper value={players.length} unit="players" noun="player" min={MIN_PLAYERS} max={MAX_PLAYERS} onChange={resize} />
      <ul className="player-list pop-in">
        {players.map((p, i) => (
          <li key={p.id} className="player-list__row">
            <TextField label={`Name of player ${i + 1}`} placeholder={`Player ${i + 1}`} value={p.name} maxLength={NAME_MAX_LENGTH} enterKeyHint="next" onChange={(name) => rename(p.id, name)} />
            <button type="button" className="player-list__remove" aria-label={`Remove ${p.name || `player ${i + 1}`}`} disabled={!canRemove} onClick={() => remove(p.id)}>
              <CrossIcon />
            </button>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
