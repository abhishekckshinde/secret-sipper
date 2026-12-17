import { Button } from '../components/Button';
import { PaperStrip } from '../components/GiftWrap';
import { PageTitle, Screen } from '../components/Screen';
import type { Award } from '../game/awards';
import { WRAPPING } from '../theme/papers';
import './EndScreen.css';

type Props = { awards: Award[]; onPlayAgain: () => void; onFinish: () => void };

export function EndScreen({ awards, onPlayAgain, onFinish }: Props) {
  return (
    <Screen className="end">
      <PageTitle>That's a wrap</PageTitle>
      <ul className="awards stagger">
        {awards.map((a) => (
          <li key={a.title} className="award">
            <PaperStrip wrapping={WRAPPING[a.paper]} height={22} />
            <div className="award__body">
              <div className="award__title">{a.title}</div>
              <div className="award__who">{a.who}</div>
              <div>{a.why}</div>
            </div>
          </li>
        ))}
      </ul>
      <p className="end__note">Drink some water, finish the snacks, and text the group when you're home.</p>
      <div className="end__actions">
        <Button size="lg" onClick={onPlayAgain}>Play again, same people</Button>
        <Button variant="secondary" onClick={onFinish}>Finish and delete names</Button>
      </div>
    </Screen>
  );
}
