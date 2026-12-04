import fs from 'node:fs';
import { join } from 'node:path';
import { loadConfig } from '../config.ts';
import { FILES } from '../paths.ts';
import { testCommand } from '../tests/commands.ts';
import { assert } from '../tests.ts';
import type { ClaspenvConfig } from '../types.ts';
import { createInit } from './init.ts';

const init = createInit(async (question) => {
  switch (question) {
    case 'dev:':
      return 'dev-script';
    case 'stage:':
      return 'stage-script';
    case 'prod:':
      return 'prod-script';
    default:
      throw new Error(`Unexpected prompt: ${question}`);
  }
});

testCommand(init, 'init', (it) => {
  it('creates a configuration file when one does not exist', async (run, {
    cwd,
  }) => {
    const result = await run();
    assert.equal(result.error, undefined);

    assert.deepEqual<ClaspenvConfig>(
      loadConfig(join(cwd, FILES.claspenvConfig)),
      {
        dev: { script_id: 'dev-script' },
        stage: { script_id: 'stage-script' },
        prod: { script_id: 'prod-script' },
      },
    );

    const retry = await run();
    assert(retry.error?.message.includes('clear'));
  });
});

const cancelled = createInit(async (question) => {
  if (question === 'dev:') return 'dev-script';
  assert.equal(question, 'stage:');
  return null;
});

testCommand(cancelled, 'init', (it) => {
  it('stops execution when a user cancels a prompt', async (run, { cwd }) => {
    const result = await run();

    assert.equal(result.error, undefined);
    assert.equal(fs.existsSync(join(cwd, FILES.claspenvConfig)), false);
  });
});
