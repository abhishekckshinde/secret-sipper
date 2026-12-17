import { PARTY_ID_ALPHABET } from '../../shared/party';
import type { IdGenerator } from '../parties/ports';

/** Cryptographically random ids from the readable alphabet. */
export const randomReadableId: IdGenerator = (length) => {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => PARTY_ID_ALPHABET[b % PARTY_ID_ALPHABET.length]).join('');
};
