// Applies D1 migrations using the database id from cloudflare.config.ts.
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const id = readFileSync(new URL('../cloudflare.config.ts', import.meta.url), 'utf8').match(/id:\s*"([0-9a-f-]{36})"/)?.[1];
if (!id) throw new Error('No D1 database id found in cloudflare.config.ts');
execSync(`npx cf d1 migrations apply ${id} ${process.argv[2] ?? '--local'}`, { stdio: 'inherit' });
