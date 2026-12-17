// A tiny router: three pages, matched from the address bar.
import { useSyncExternalStore } from 'react';
import { isPartyId } from '../shared/party';

export type Route = { page: 'home' } | { page: 'new' } | { page: 'party'; id: string };

export const paths = {
  home: '/',
  newParty: '/new',
  party: (id: string) => `/p/${id}`,
};

export function matchRoute(pathname: string): Route {
  if (pathname === paths.newParty) return { page: 'new' };
  const party = pathname.match(/^\/p\/([^/]+)\/?$/);
  if (party && isPartyId(party[1])) return { page: 'party', id: party[1] };
  return { page: 'home' };
}

const CHANGE = 'routechange';

export function navigate(path: string, { replace = false } = {}) {
  if (location.pathname === path) return;
  history[replace ? 'replaceState' : 'pushState'](null, '', path);
  window.dispatchEvent(new Event(CHANGE));
  window.scrollTo?.(0, 0);
}

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}

/** The current page's path, kept up to date. */
export const usePathname = () => useSyncExternalStore(subscribe, () => location.pathname);
