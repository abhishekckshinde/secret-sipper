import { describe, expect, it } from 'vitest';

import { cn } from './utils';

describe('cn', () => {
  it('keeps a colour next to a custom type size', () => {
    expect(cn('text-white', 'text-lead')).toBe('text-white text-lead');
  });

  it('still lets a later size win over an earlier one', () => {
    expect(cn('text-lead', 'text-ui')).toBe('text-ui');
  });
});
