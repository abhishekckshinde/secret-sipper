import './CardText.css';

type Props = { text: string; justOpened: boolean; swaps: number };

/** The card's main words. Rises in after unwrapping, slides in after a swap. */
export function CardText({ text, justOpened, swaps }: Props) {
  const motion = justOpened ? 'is-revealed' : swaps ? 'is-swapped' : '';
  return <p key={swaps} className={`card-text ${motion}`}>{text}</p>;
}
