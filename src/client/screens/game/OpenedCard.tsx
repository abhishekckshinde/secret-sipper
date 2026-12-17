import type { Dispatch } from 'react';
import { PaperStrip, UnwrapOverlay } from '../../components/GiftWrap';
import type { GameAction } from '../../game/game';
import type { GameState } from '../../game/types';
import type { CardView } from '../../game/view';
import type { Wrapping } from '../../theme/papers';
import { GiftGuess } from './GiftGuess';
import { MissionHandover } from './MissionHandover';
import { TimerPanel } from './TimerPanel';
import './OpenedCard.css';

type Props = {
  game: GameState;
  card: CardView;
  wrapping: Wrapping;
  justOpened: boolean;
  dispatch: Dispatch<GameAction>;
  onCelebrate: () => void;
};

/** The inside of a card once it's unwrapped. What shows depends on the kind of card and where it's up to. */
export function OpenedCard({ game, card, wrapping, justOpened, dispatch, onCelebrate }: Props) {
  const { phase } = game;
  const showsText = phase === 'open' || phase === 'answer' || phase === 'result';
  const choosingGiver = phase === 'guess' || phase === 'own';
  const showsSips = !!card.howToSip && !choosingGiver && phase !== 'hidden';

  return (
    <section className="opened">
      <PaperStrip wrapping={wrapping} height={26} />
      <div className="opened__body">
        <div className="opened__heading">
          <h1 className="opened__kind">{card.heading}</h1>
          <div className="opened__for">For {card.isPersonal ? card.forName : 'everyone'}</div>
        </div>

        {showsText && <CardText text={card.text} justOpened={justOpened} swaps={game.swaps} />}
        {phase === 'answer' && card.answer && <TrickAnswer answer={card.answer} />}
        {phase === 'open' && card.kind === 'timed' && (
          <TimerPanel key={`${game.position}-${game.deck[game.position].index}`} seconds={card.seconds} onEnd={onCelebrate} />
        )}
        {phase === 'hidden' && <MissionHandover name={card.forName} onReveal={() => dispatch({ type: 'revealMission' })} />}
        {choosingGiver && <GiftGuess game={game} recipient={card.forName} dispatch={dispatch} />}
        {showsSips && <div className="opened__sips">{card.howToSip}</div>}
      </div>
      {justOpened && <UnwrapOverlay wrapping={wrapping} />}
    </section>
  );
}

function CardText({ text, justOpened, swaps }: { text: string; justOpened: boolean; swaps: number }) {
  const animation = justOpened ? 'is-revealed' : swaps ? (swaps % 2 ? 'is-swapped' : 'is-swapped-again') : '';
  return <p key={swaps} className={`opened__text ${animation}`}>{text}</p>;
}

function TrickAnswer({ answer }: { answer: string }) {
  return (
    <div aria-live="polite" className="opened__answer">
      <span className="opened__answer-label">Answer</span>
      <span className="opened__answer-text">{answer}</span>
    </div>
  );
}
