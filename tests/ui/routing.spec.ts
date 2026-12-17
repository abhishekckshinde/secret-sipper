import { expect } from 'vitest';
import { matchRoute, paths } from '../../src/client/router';
import { feature, scenario } from '../support/bdd';

feature('Page addresses', () => {
  scenario('each address opens the right page', () => {
    expect(matchRoute('/')).toEqual({ page: 'home' });
    expect(matchRoute(paths.newParty)).toEqual({ page: 'new' });
    expect(matchRoute(paths.party('abcdefghjk'))).toEqual({ page: 'party', id: 'abcdefghjk' });
  });

  scenario('anything unrecognised goes home', () => {
    for (const path of ['/p/short', '/p/ABCDEFGHJK', '/p/abcdefghjk/extra', '/nope']) expect(matchRoute(path)).toEqual({ page: 'home' });
  });
});
