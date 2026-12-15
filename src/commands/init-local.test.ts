import fs from 'node:fs';
import { join } from 'node:path';
import { loadConfig } from '../config.ts';
import { FILES } from '../paths.ts';
import { testCommand } from '../tests/commands.ts';
import { generateID } from '../tests/ids.ts';
import { assert } from '../tests.ts';
import type { ClaspenvConfig } from '../types.ts';
import initLocal from './init-local.ts';

testCommand(initLocal, 'init-local', (it) => {
  it('creates a local config in the project root', async (run, { cwd }) => {
    const config = FILES.localClaspenvConfig;
    const configPath = join(cwd, config);

    assert.equal(fs.existsSync(configPath), false);

    const id = generateID('local');
    const result = await run('--script-id', id);

    assert.equal(result.error, undefined);
    assert(result.stdout.includes(config));

    assert.deepEqual<ClaspenvConfig>(loadConfig(configPath), {
      local: { script_id: id },
    });
  });

  it('overwrites an existing local config', async (run, { cwd }) => {
    const configPath = join(cwd, FILES.localClaspenvConfig);

    const alfa = generateID('alfa');
    const bravo = generateID('bravo');

    await run('--script-id', alfa);
    const result = await run('--script-id', bravo);

    assert.equal(result.error, undefined);

    assert.deepEqual<ClaspenvConfig>(loadConfig(configPath), {
      local: { script_id: bravo },
    });
  });

  it('validates the script ID', async (run) => {
    const invalid = generateID('alfa', { invalid: true });

    const result = await run('--script-id', invalid);

    assert.notEqual(result.error, undefined);
    assert(result.stderr.includes(invalid));
  });
});
