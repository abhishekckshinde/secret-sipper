import './GiftTag.css';

/** The "To: name" tag tied to a wrapped card. */
export function GiftTag({ to, note }: { to: string; note: string }) {
  return (
    <span className="gift-tag">
      <span className="gift-tag__hole" />
      <span className="gift-tag__to">To</span>
      <span className="gift-tag__name">{to}</span>
      <span className="gift-tag__note">{note}</span>
    </span>
  );
}
