import { BackButton } from '../../components/BackButton';
import { Button } from '../../components/Button';
import { ChoiceGrid } from '../../components/ChoiceGrid';
import { PaperStrip } from '../../components/PaperStrip';
import { PageTitle } from '../../components/PageTitle';
import { Screen } from '../../components/Screen';
import { Toggle } from '../../components/Toggle';
import { LENGTH_OPTIONS, LEVEL_OPTIONS } from '../../game/rules';
import type { CardKind, Level, Settings } from '../../game/types';
import { setupSummary } from '../../game/view';
import './MoodScreen.css';

type Props = { settings: Settings; playerCount: number; onChange: (settings: Settings) => void; onBack: () => void; onNext: () => void };

const LEVEL_PAPER: Record<Level, CardKind> = { mild: 'water', cheeky: 'dare' };

export function MoodScreen({ settings, playerCount, onChange, onBack, onNext }: Props) {
  const update = (change: Partial<Settings>) => onChange({ ...settings, ...change });

  const levels = LEVEL_OPTIONS.map((o) => ({
    value: o.value,
    content: (
      <>
        <PaperStrip kind={LEVEL_PAPER[o.value]} size="lg" />
        <span className="mood__level"><span className="mood__level-name">{o.name}</span><span className="mood__level-about">{o.about}</span></span>
      </>
    ),
  }));
  const lengths = LENGTH_OPTIONS.map((o) => ({
    value: o.value,
    content: <><span className="mood__length-number">{o.value}</span><span className="mood__length-name">{o.name}</span></>,
  }));

  return (
    <Screen>
      <BackButton onClick={onBack} />
      <PageTitle>Set the mood</PageTitle>
      <ChoiceGrid look="tile" columns={2} options={levels} value={settings.level} onChange={(level) => update({ level })} />
      <Toggle
        label="Mystery gift swap"
        note={settings.gifts ? 'On. Everyone opens a gift and guesses who gave it.' : 'Off. Just cards and drinks.'}
        on={settings.gifts}
        onChange={(gifts) => update({ gifts })}
      />
      <h2 className="mood__subheading">{settings.gifts ? 'Cards between gifts' : 'Cards per player'}</h2>
      <ChoiceGrid look="pill" columns={3} options={lengths} value={settings.cardsPerTurn} onChange={(cardsPerTurn) => update({ cardsPerTurn })} />
      <p className="mood__summary">{setupSummary(playerCount, settings.cardsPerTurn, settings.gifts)}</p>
      <Button size="lg" className="mood__next" onClick={onNext}>Next</Button>
    </Screen>
  );
}
