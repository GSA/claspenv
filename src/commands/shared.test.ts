import { unlinkSync } from 'node:fs';
import { getScriptID } from '../clasp/config.ts';
import { saveConfig } from '../config.ts';
import { buildContext } from '../context.ts';
import { testCommand, withEnvironments } from '../tests/commands.ts';
import { assert } from '../tests.ts';
import { C, scopeCommands } from './shared.ts';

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
