import { Button } from '../../components/Button';
import { HomeIllustration } from '../../components/HomeIllustration';
import { Notice } from '../../components/Notice';
import { PageTitle } from '../../components/PageTitle';
import './HomeScreen.css';

type Props = { canResume: boolean; notice?: string; onStart: () => void; onResume: () => void; onHelp: () => void };

export function HomeScreen({ canResume, notice, onStart, onResume, onHelp }: Props) {
  return (
    <div className="home stagger">
      <div className="home__intro">
        <PageTitle size="xl">Secret Sipper</PageTitle>
        <p className="home__tagline">The party drinking game. One phone, pass it round, unwrap a card.</p>
      </div>
      <HomeIllustration />
      <div className="home__actions">
        {canResume ? (
          <>
            <Button size="lg" onClick={onResume}>Resume your party</Button>
            <Button variant="secondary" onClick={onStart}>Start a new party</Button>
          </>
        ) : (
          <Button size="lg" onClick={onStart}>Start a party</Button>
        )}
        <Button variant="link" onClick={onHelp}>How to play</Button>
        {notice && <Notice role="status">{notice}</Notice>}
        <p className="home__small-print">Adults only if there's alcohol. Soft drinks count too.</p>
      </div>
    </div>
  );
}
