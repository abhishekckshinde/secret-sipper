import type { PinHasher } from '../parties/ports';

/**
 * Hashes a PIN with its salt and a server-only secret ("pepper"), so a copy of the database
 * alone isn't enough to work PINs out.
 */
const encoder = new TextEncoder();

export function pepperedSha256(secret: string): PinHasher {
  return {
    async hash(pin, salt) {
      const digest = await crypto.subtle.digest('SHA-256', encoder.encode(`${salt}:${pin}:${secret}`));
      return btoa(String.fromCharCode(...new Uint8Array(digest)));
    },
  };
}

/** Compares without leaking where the strings differ through timing. */
export function constantTimeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
