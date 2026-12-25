import { describe, expect, it } from 'vitest';

import { clientKey } from './clientKey';

describe('clientKey', () => {
  it('keeps IPv4 addresses apart', () => {
    expect(clientKey('203.0.113.7')).toBe('203.0.113.7');
    expect(clientKey('::ffff:203.0.113.7')).toBe('::ffff:203.0.113.7');
  });

  it('treats every address in an IPv6 /64 as one client', () => {
    const key = '2001:db8:1:2::/64';
    expect(clientKey('2001:db8:1:2:aaaa:bbbb:cccc:dddd')).toBe(key);
    expect(clientKey('2001:0DB8:0001:0002::1')).toBe(key);
    expect(clientKey('2001:db8:1:3::1')).not.toBe(key);
  });

  it('expands a shortened network part', () => {
    expect(clientKey('2001:db8::1')).toBe('2001:db8:0:0::/64');
    expect(clientKey('::1')).toBe('0:0:0:0::/64');
  });

  it('puts clients without an address in one bucket', () => {
    expect(clientKey(null)).toBe('unknown');
  });
});
