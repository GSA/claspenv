import fs from 'node:fs';
import { join } from 'node:path';
import { loadConfig } from '../config.ts';
import { FILES } from '../paths.ts';
import { testCommand } from '../tests/commands.ts';
import { assert } from '../tests.ts';
import type { ClaspenvConfig } from '../types.ts';
import initLocal from './init-local.ts';

testCommand(initLocal, 'init-local', (it) => {
  it('creates a local config in the project root', async (run, { cwd }) => {
    const config = FILES.localClaspenvConfig;
    const configPath = join(cwd, config);

    assert.equal(fs.existsSync(configPath), false);

    const result = await run('--script-id', 'local-script');

    assert.equal(result.error, undefined);
    assert(result.stdout.includes(config));

    assert.deepEqual<ClaspenvConfig>(loadConfig(configPath), {
      local: { script_id: 'local-script' },
    });
  });

  it('overwrites an existing local config', async (run, { cwd }) => {
    const configPath = join(cwd, FILES.localClaspenvConfig);

    await run('--script-id', 'old-script');
    const result = await run('--script-id', 'new-script');

    assert.equal(result.error, undefined);

    assert.deepEqual<ClaspenvConfig>(loadConfig(configPath), {
      local: { script_id: 'new-script' },
    });
  });
});
