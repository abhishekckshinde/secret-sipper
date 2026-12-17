import { afterEach } from 'vitest';

// Only UI specs (jsdom) need DOM matchers and clean-up.
if (typeof document !== 'undefined') {
  await import('@testing-library/jest-dom/vitest');
  const { cleanup } = await import('@testing-library/react');
  afterEach(() => cleanup());
}
