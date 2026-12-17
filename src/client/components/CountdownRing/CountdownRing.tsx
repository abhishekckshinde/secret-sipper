import './CountdownRing.css';

const CIRCUMFERENCE = 402;

type Props = { secondsLeft: number; total: number; running: boolean };

/** Circular countdown. Beats for the last 10 seconds, shakes at zero. */
export function CountdownRing({ secondsLeft, total, running }: Props) {
  const done = running && secondsLeft === 0;
  const state = !running ? '' : done ? 'is-done' : secondsLeft <= 10 ? 'is-ending' : '';
  return (
    <div className={`ring ${state}`}>
      <svg aria-hidden="true" width="140" height="140" viewBox="0 0 140 140" className="ring__svg">
        <defs><linearGradient id="ring-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF8A3D" /><stop offset="1" stopColor="#C2187A" /></linearGradient></defs>
        <circle cx="70" cy="70" r="64" fill="none" stroke="#F0DDE4" strokeWidth="10" />
        <circle cx="70" cy="70" r="64" fill="none" stroke="url(#ring-gradient)" strokeWidth="10" strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`} strokeDashoffset={Math.round(CIRCUMFERENCE * (1 - secondsLeft / total))} className="ring__progress" />
      </svg>
      <div role="timer" className="ring__label">
        {done ? <span className="ring__done">Time!</span> : <><span className="ring__seconds">{secondsLeft}</span><span className="ring__unit">seconds</span></>}
      </div>
    </div>
  );
}
