import { useState } from 'react';
import { Button } from '../../components/Button';
import { RemovableChip } from '../../components/RemovableChip';
import { Sheet } from '../../components/Sheet';
import { TextField } from '../../components/TextField';
import { canAddPlayer, canRemovePlayer } from '../../game/players';
import { NAME_MAX_LENGTH } from '../../game/rules';
import type { Player } from '../../game/types';
import { ShareLink } from '../ShareLink';
import './PartyMenu.css';

type Props = {
  players: Player[];
  link: string;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onLock: () => void;
  onHelp: () => void;
  onEnd: () => void;
  onClose: () => void;
};

export function PartyMenu({ players, link, onAddPlayer, onRemovePlayer, onLock, onHelp, onEnd, onClose }: Props) {
  const [lateName, setLateName] = useState('');
  const canAdd = !!lateName.trim() && canAddPlayer(players);

  const add = () => { if (canAdd) { onAddPlayer(lateName); setLateName(''); } };

  return (
    <Sheet title="Party menu" closeLabel="Back to the game" onClose={onClose}>
      <div className="party-menu__add">
        <TextField label="Late arrival's name" placeholder="Late arrival's name" value={lateName} maxLength={NAME_MAX_LENGTH} onChange={setLateName} className="party-menu__field" />
        <Button disabled={!canAdd} onClick={add}>Add</Button>
      </div>
      <div className="party-menu__players">
        {players.map((p) => <RemovableChip key={p.id} label={p.name} disabled={!canRemovePlayer(players)} onRemove={() => onRemovePlayer(p.id)} />)}
      </div>
      <ShareLink link={link} />
      <Button size="lg" onClick={onLock}>Lock with PIN</Button>
      <Button variant="secondary" onClick={onHelp}>How to play</Button>
      <Button variant="secondary" className="party-menu__end" onClick={onEnd}>End the game</Button>
    </Sheet>
  );
}
