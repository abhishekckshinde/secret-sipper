import { Button } from '../../../../components/Button';
import { CountdownRing } from '../../../../components/CountdownRing';
import { useCountdown } from '../../../../hooks/useCountdown';
import { useServices } from '../../../../services/ServicesContext';
import './TimerPanel.css';

/** Countdown for a timed challenge. Beeps, buzzes and celebrates at zero. */
export function TimerPanel({ seconds, onEnd }: { seconds: number; onEnd: () => void }) {
  const { alarm } = useServices();
  const timer = useCountdown(seconds, () => { alarm.ring(); onEnd(); });

  return (
    <div className="timer-panel">
      <CountdownRing secondsLeft={timer.secondsLeft} total={seconds} running={timer.running} />
      <Button size="lg" className="timer-panel__start" onClick={() => { alarm.prepare(); timer.start(); }}>
        {timer.running ? 'Restart' : 'Start the timer'}
      </Button>
    </div>
  );
}
