// A party at /p/<id>: asks for the PIN if this phone isn't in yet, then plays.
import { useParty } from '../../hooks/useParty';
import { OFFLINE_MESSAGE, PARTY_GONE_MESSAGE } from '../../messages';
import { navigate, paths } from '../../router';
import { LoadingScreen } from '../../screens/LoadingScreen';
import { PinScreen } from '../../screens/PinScreen';
import { HomePage } from '../HomePage';
import { PartyInPlay } from './parts/PartyInPlay';

export function PartyPage({ id }: { id: string }) {
  const { party, unlock, lock, remove } = useParty(id);

  switch (party.status) {
    case 'loading':
      return <LoadingScreen />;
    case 'locked':
      return (
        <PinScreen
          mode="unlock"
          lockedUntil={party.lockedUntil}
          onSubmit={unlock}
          onBack={() => navigate(paths.home)}
          onForgot={() => navigate(paths.newParty)}
        />
      );
    case 'missing':
      return <HomePage notice={PARTY_GONE_MESSAGE} />;
    case 'offline':
      return <HomePage notice={OFFLINE_MESSAGE} />;
    case 'ready':
      return <PartyInPlay key={id} id={id} initial={party.game} onLock={lock} onRemove={remove} />;
  }
}
