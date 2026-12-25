/**
 * Writes out/_headers, the security headers Cloudflare adds to every page and
 * asset. Runs after `next build`, because Next.js puts inline scripts in the
 * HTML and the policy allows exactly those, by hash, instead of allowing all
 * inline script. (The Worker sets its own headers on /api responses.)
 *
 * Adding a third-party script (analytics, ads) means adding its origin here.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Cloudflare ignores a _headers line longer than this. */
const MAX_LINE = 2000;

const out = fileURLToPath(new URL('../out/', import.meta.url));
const hashes = new Set<string>();
for (const file of readdirSync(out, { recursive: true, encoding: 'utf8' })) {
  if (!file.endsWith('.html')) continue;
  const html = readFileSync(join(out, file), 'utf8');
  for (const [, attributes = '', body = ''] of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/g
  )) {
    if (/\bsrc=/.test(attributes)) continue;
    hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
}
if (!hashes.size) throw new Error('No inline scripts found in out/. Run next build first.');

const policy = [
  "default-src 'self'",
  `script-src 'self' ${[...hashes].join(' ')}`,
  // Radix Dialog adds a <style> element to lock scrolling behind a sheet.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const lines = [
  `Content-Security-Policy: ${policy}`,
  'X-Content-Type-Options: nosniff',
  'X-Frame-Options: DENY',
  'Referrer-Policy: strict-origin-when-cross-origin',
  'Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy: same-origin',
  'Strict-Transport-Security: max-age=31536000',
];
const long = lines.find((line) => line.length + 2 > MAX_LINE);
if (long) throw new Error(`Header too long for Cloudflare: ${long.slice(0, 60)}…`);

writeFileSync(join(out, '_headers'), `/*\n${lines.map((line) => `  ${line}`).join('\n')}\n`);
console.log(`Wrote out/_headers with ${hashes.size} script hashes`);
