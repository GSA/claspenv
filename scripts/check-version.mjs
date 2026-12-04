// @ts-check

import { readFileSync } from 'node:fs';
import { VERSION } from '../src/version.ts';

const { version } = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
);

if (VERSION !== version) {
  console.error('Inconsistent versions detected');
  console.error(`package.json: ${version}`);
  console.error(`src/version.ts: ${VERSION}`);

  process.exitCode = 1;
} else {
  console.log(`Version ${version} is consistent`);
}
