import { bankFromRows, isPlayable, type Bank, type CardRow } from './cards';
import { FALLBACK_ROWS } from './fallbackDeck';

export const FALLBACK_BANK: Bank = bankFromRows(FALLBACK_ROWS);

/**
 * The live deck from D1, or null when the API is unreachable (next dev has no
 * Worker), rate-limited, or returns a bank too thin to deal from. The caller
 * keeps playing the bundled deck in every one of those cases.
 */
export async function fetchBank(signal?: AbortSignal): Promise<Bank | null> {
  try {
    const res = await fetch('/api/deck', { signal, headers: { accept: 'application/json' } });
    if (!res.ok) return null;
    const body = (await res.json()) as { cards?: unknown };
    if (!Array.isArray(body.cards)) return null;
    const bank = bankFromRows(body.cards as CardRow[]);
    return isPlayable(bank) ? bank : null;
  } catch {
    return null;
  }
}
