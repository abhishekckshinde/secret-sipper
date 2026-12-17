import { nameOf } from './players';
import type { CardKind, GameState, PlayerId } from './types';

export type Award = { title: string; who: string; why: string; paper: CardKind };

export function awardsFor(s: GameState): Award[] {
  const names = (ids: (PlayerId | null)[]) => [...new Set(ids)].map((id) => nameOf(s.players, id)).join(', ');
  const awards: Award[] = [];

  const sneaky = s.results.filter((r) => r.giver && r.giver !== r.guess).map((r) => r.giver);
  if (sneaky.length) awards.push({ title: 'Best-kept secret', who: names(sneaky), why: 'Gave a gift and got away with it.', paper: 'gift' });

  const detectives = s.results.filter((r) => r.giver && r.giver === r.guess).map((r) => r.to);
  if (detectives.length) awards.push({ title: 'Chief detective', who: names(detectives), why: 'Guessed who their gift was from.', paper: 'likely' });

  const most = Math.max(0, ...Object.values(s.dares));
  if (most) {
    const stars = Object.keys(s.dares).filter((id) => s.dares[id] === most);
    awards.push({ title: 'Star performer', who: names(stars), why: most === 1 ? '1 dare or challenge done.' : `${most} dares and challenges done.`, paper: 'rule' });
  }
  return awards;
}
