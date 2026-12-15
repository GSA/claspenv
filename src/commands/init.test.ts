import fs from 'node:fs';
import { join } from 'node:path';
import { loadConfig } from '../config.ts';
import { FILES } from '../paths.ts';
import { testCommand } from '../tests/commands.ts';
import { generateID } from '../tests/ids.ts';
import { assert } from '../tests.ts';
import type { ClaspenvConfig } from '../types.ts';
import { createInit } from './init.ts';

const ids = {
  dev: generateID('dev'),
  stage: generateID('stage'),
  prod: generateID('prod'),
};

const init = createInit(async (question) => {
  switch (question) {
    case 'dev:':
      return ids.dev;
    case 'stage:':
      return ids.stage;
    case 'prod:':
      return ids.prod;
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
        dev: { script_id: ids.dev },
        stage: { script_id: ids.stage },
        prod: { script_id: ids.prod },
      },
    );

    const retry = await run();
    assert(retry.error?.message.includes('clear'));
  });
});

const cancelled = createInit(async (question) => {
  if (question === 'dev:') return ids.dev;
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

const invalidID = generateID('id', { invalid: true });

testCommand(
  createInit(async () => invalidID),
  'init',
  (it) => {
    it('validates script IDs', async (run, { cwd }) => {
      const result = await run();

      assert.notEqual(result.error, undefined);
      assert.equal(fs.existsSync(join(cwd, FILES.claspenvConfig)), false);

      assert(result.stderr.includes(invalidID));
    });
  },
);
