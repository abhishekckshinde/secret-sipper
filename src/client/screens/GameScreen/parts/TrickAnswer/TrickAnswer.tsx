import './TrickAnswer.css';

/** The answer to a trick question, revealed after everyone has guessed. */
export function TrickAnswer({ answer }: { answer: string }) {
  return (
    <div aria-live="polite" className="trick-answer">
      <span className="trick-answer__label">Answer</span>
      <span className="trick-answer__text">{answer}</span>
    </div>
  );
}
