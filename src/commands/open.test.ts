import { testCommand, withEnvironments } from '../tests/commands.ts';
import { mockDeployments } from '../tests/deployments.ts';
import { assert, mockClasp } from '../tests.ts';
import open from './open.ts';

testCommand(open, 'open', (it) => {
  withEnvironments((env, test) => {
    it('opens the active deployment', async (run) => {
      const mocked = mockDeployments({ active: true });

      await mockClasp(
        {
          'list-deployments': mocked.code,
          'open-web-app': '',
        },
        async (checkArgs) => {
          const result = await test(() => run(env));

          assert.equal(result.error, undefined);

          assert.deepEqual(checkArgs('list-deployments'), ['--json']);
          assert.deepEqual(checkArgs('open-web-app'), [mocked.activeID]);
        },
      );
    });

    it('can show the active deployment without opening it', async (run) => {
      const mocked = mockDeployments({ active: true });

      await mockClasp(
        {
          'list-deployments': mocked.code,
          'open-web-app': '',
        },
        async (checkArgs) => {
          const result = await test(() => run(env, '--dry-run'));

          assert.equal(result.error, undefined);
          assert(mocked.activeID, 'no active ID');

          assert(
            result.stdout.includes(mocked.activeID),
            'no active ID listed',
          );

          assert.deepEqual(checkArgs('list-deployments'), ['--json']);
          assert.deepEqual(checkArgs('open-web-app'), []);
        },
      );
    });

    it('throws when no active deployment is found', async (run) => {
      await mockClasp(
        {
          'list-deployments': mockDeployments().code,
          'open-web-app': '',
        },
        async (checkArgs) => {
          const result = await test(() => run(env));
          assert(result.error?.message.includes(env));

          assert.deepEqual(checkArgs('list-deployments'), ['--json']);
          assert.deepEqual(checkArgs('open-web-app'), []);
        },
      );
    });
  });
});
