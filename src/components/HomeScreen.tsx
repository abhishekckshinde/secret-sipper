import { HeroArt } from './HeroArt';
import { Button } from './ui/button';

interface HomeScreenProps {
  saved: boolean;
  onResume: () => void;
  onNew: () => void;
  onHelp: () => void;
}

export function HomeScreen({ saved, onResume, onNew, onHelp }: HomeScreenProps) {
  return (
    <div className="stagger flex flex-1 flex-col">
      <div className="flex flex-col gap-3.5 px-6 pt-15">
        <h1 className="gradient-title m-0 text-hero tracking-[-0.01em]">Secret Sipper</h1>
        <p className="m-0 max-w-80 text-lead text-balance">
          The party drinking game. One phone, pass it round, unwrap a card.
        </p>
      </div>
      <HeroArt />
      <div className="flex flex-col gap-2.5 px-6 pt-5 pb-[max(22px,env(safe-area-inset-bottom))]">
        {saved ? (
          <>
            <Button onClick={onResume}>Resume your party</Button>
            <Button variant="outline" size="md" onClick={onNew}>
              Start a new party
            </Button>
          </>
        ) : (
          <Button onClick={onNew}>Start a party</Button>
        )}
        <Button variant="link" size="sm" onClick={onHelp}>
          How to play
        </Button>
        <p className="m-0 text-center text-fine text-balance">
          Adults only if there&apos;s alcohol. Soft drinks count too.
        </p>
      </div>
    </div>
  );
}
