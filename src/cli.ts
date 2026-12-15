#!/usr/bin/env node

import { run } from 'larkspur';
import commands from './commands/all.ts';
import { VERSION } from './version.ts';

await run(commands, {
  description: 'Manage Google Apps Script environments',
  name: 'claspenv',
  version: VERSION,
});
