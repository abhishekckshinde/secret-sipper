// Gherkin-style names so test output reads like a spec:
//   Feature: Joining a party with a PIN
//     ✓ Scenario: a friend types the right PIN
// Inside each scenario, steps are marked with given / when / then comments.
import { describe, it } from 'vitest';

export const feature = (name: string, body: () => void) => describe(`Feature: ${name}`, body);
export const scenario = (name: string, body: () => unknown) => it(`Scenario: ${name}`, body);
