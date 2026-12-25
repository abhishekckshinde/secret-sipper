'use client';

import { awards } from '@/lib/game';

import { BowGradients } from './Bow';
import { Confetti } from './Confetti';
import { EndScreen } from './EndScreen';
import { HomeScreen } from './HomeScreen';
import { MoodScreen } from './MoodScreen';
import { PartySheet } from './PartySheet';
import { PlayersScreen } from './PlayersScreen';
import { PlayScreen } from './PlayScreen';
import { useParty } from './useParty';

/**
 * The client boundary: the whole game is one stateful screen, so this is as
 * deep as it can go. page.tsx stays a Server Component and prerenders the
 * home screen as static HTML.
 */
export function Game() {
  const { state, actions } = useParty();
  const { screen } = state;

  return (
    <main
      id="main"
      className="relative flex min-h-dvh flex-col items-center overflow-clip bg-linear-165 from-ground-1 via-ground-2 to-ground-3"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[12%] -left-[30%] h-[60%] w-[110%] animate-drift bg-radial-[closest-side] from-glow-rose to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[35%] -bottom-[10%] h-[62%] w-[120%] animate-drift-2 bg-radial-[closest-side] from-glow-amber to-transparent"
      />
      <BowGradients />
      <div className="relative z-1 flex min-h-dvh w-full max-w-table flex-col">
        {screen === 'home' && (
          <HomeScreen
            saved={state.saved}
            onResume={actions.resume}
            onNew={actions.newParty}
            onHelp={actions.openHelp}
          />
        )}
        {screen === 'players' && (
          <PlayersScreen
            players={state.players}
            onBack={actions.goHome}
            onNext={actions.goMood}
            onFewer={actions.fewer}
            onMore={actions.more}
            onRename={actions.rename}
            onDrop={actions.drop}
          />
        )}
        {screen === 'mood' && (
          <MoodScreen
            settings={state.settings}
            playerCount={state.players.length}
            onBack={actions.goPlayers}
            onChange={actions.setSettings}
            onStart={actions.begin}
          />
        )}
        {screen === 'game' && <PlayScreen state={state} actions={actions} />}
        {screen === 'end' && (
          <EndScreen
            awards={awards(state.players, state.results, state.dares)}
            onAgain={actions.again}
            onWipe={actions.wipe}
          />
        )}
      </div>
      <PartySheet
        sheet={state.sheet}
        players={state.players}
        late={state.late}
        onClose={actions.closeSheet}
        onHelp={actions.openHelp}
        onTypeLate={actions.typeLate}
        onAddLate={actions.addLate}
        onRemove={actions.removeLate}
        onFinish={actions.finish}
      />
      {state.partying && <Confetti key={state.confetti} />}
    </main>
  );
}
