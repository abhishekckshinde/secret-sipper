import type { Dispatch } from 'react';
import { PaperStrip } from '../../../../components/PaperStrip';
import { Notice } from '../../../../components/Notice';
import { UnwrapOverlay } from '../../../../components/UnwrapOverlay';
import type { GameAction } from '../../../../game/game';
import type { GameState } from '../../../../game/types';
import type { CardView } from '../../../../game/view';
import { CardText } from '../CardText';
import { GiftGuess } from '../GiftGuess';
import { MissionHandover } from '../MissionHandover';
import { TimerPanel } from '../TimerPanel';
import { TrickAnswer } from '../TrickAnswer';
import './OpenedCard.css';

type Props = { game: GameState; card: CardView; justOpened: boolean; dispatch: Dispatch<GameAction>; onCelebrate: () => void };

/** The inside of a card once it's unwrapped. What shows depends on the kind of card and where it's up to. */
export function OpenedCard({ game, card, justOpened, dispatch, onCelebrate }: Props) {
  const { phase } = game;
  const showsText = phase === 'open' || phase === 'answer' || phase === 'result';
  const choosingGiver = phase === 'guess' || phase === 'own';
  const showsSips = !!card.howToSip && !choosingGiver && phase !== 'hidden';

  return (
    <section className="opened">
      <PaperStrip kind={card.kind} />
      <div className="opened__body">
        <div className="opened__heading">
          <h1 className="opened__kind">{card.heading}</h1>
          <div className="opened__for">For {card.isPersonal ? card.forName : 'everyone'}</div>
        </div>

        {showsText && <CardText text={card.text} justOpened={justOpened} swaps={game.swaps} />}
        {phase === 'answer' && card.answer && <TrickAnswer answer={card.answer} />}
        {phase === 'open' && card.kind === 'timed' && (
          <TimerPanel key={`${game.position}-${game.swaps}`} seconds={card.seconds} onEnd={onCelebrate} />
        )}
        {phase === 'hidden' && <MissionHandover name={card.forName} onReveal={() => dispatch({ type: 'revealMission' })} />}
        {choosingGiver && <GiftGuess game={game} recipient={card.forName} dispatch={dispatch} />}
        {showsSips && <Notice tone="warm" className="opened__sips">{card.howToSip}</Notice>}
      </div>
      {justOpened && <UnwrapOverlay kind={card.kind} />}
    </section>
  );
}
