import { AppShell } from './components/AppShell';
import { HomePage } from './pages/HomePage';
import { NewPartyPage } from './pages/NewPartyPage';
import { PartyPage } from './pages/PartyPage';
import { matchRoute, usePathname } from './router';

export function App() {
  const route = matchRoute(usePathname());
  return (
    <AppShell>
      {route.page === 'home' && <HomePage />}
      {route.page === 'new' && <NewPartyPage />}
      {route.page === 'party' && <PartyPage key={route.id} id={route.id} />}
    </AppShell>
  );
}
