import { unlinkSync } from 'node:fs';
import { getScriptID } from '../clasp/config.ts';
import { saveConfig } from '../config.ts';
import { buildContext } from '../context.ts';
import { testCommand, withEnvironments } from '../tests/commands.ts';
import { assert, describe, it } from '../tests.ts';
import { actionRejected, C, scopeCommands } from './shared.ts';

describe('actionRejected', () => {
  it('allows local actions without prompting', async () => {
    const rejected = await actionRejected(
      async () => assert.fail('Local actions should skip confirmation'),
      'local',
      'deploy',
    );

    assert.equal(rejected, false);
  });

  it('prompts for confirmation in a non-local environment', async () => {
    const rejected = await actionRejected(
      async (question) => {
        assert.equal(
          question,
          'Are you sure you want to deploy to prod? (y/N):',
        );

        return 'y';
      },
      'prod',
      'deploy',
    );

    assert.equal(rejected, false);
  });

  it('rejects a declined action', async () => {
    assert.equal(await actionRejected(async () => 'n', 'stage', 'push'), true);
  });
});

const scoped = scopeCommands('Check the active script ID', (env, run) =>
  C(`Check the ${env} script ID`, () =>
    run(() => {
      console.log(getScriptID(buildContext()));
    }),
  ),
);

testCommand(scoped, 'shared', (it) => {
  withEnvironments((env, test) => {
    it("runs with the environment's script ID and restores the original", async (run, {
      context,
    }) => {
      const result = await test(() => run(env));

      assert.equal(result.error, undefined);
      assert.equal(result.stdout.trim(), env);
      assert.equal(getScriptID(context), 'clasp');
    });

    it('rejects a project without claspenv configs', async (run, {
      context,
    }) => {
      const result = await test(() => {
        unlinkSync(context.paths.claspenvConfig);
        unlinkSync(context.paths.localClaspenvConfig);
        return run(env);
      });

      assert.equal(
        result.error?.message,
        'No claspenv configuration files were found',
      );
    });

    it('rejects a missing environment config', async (run, { context }) => {
      const result = await test(() => {
        const config = context.loadConfig();
        delete config[env];
        delete config.local;

        saveConfig(context.paths.claspenvConfig, config);
        unlinkSync(context.paths.localClaspenvConfig);

        return run(env);
      });

      assert.equal(
        result.error?.message,
        `No claspenv configuration was found for ${env}`,
      );
    });
  });
});
