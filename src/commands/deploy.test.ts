import { testCommand, withEnvironments } from '../tests/commands.ts';
import { mockDeployments } from '../tests/deployments.ts';
import { assert, mockClasp } from '../tests.ts';
import { DEPLOYMENT } from '../types.ts';
import deploy from './deploy.ts';

testCommand(deploy, 'deploy', (it) => {
  withEnvironments((env, test) => {
    it('creates a new active deployment', async (run) => {
      await mockClasp(
        { deploy: '', 'list-deployments': mockDeployments().code },
        async (checkArgs) => {
          const result = await test(() => run(env));

          assert.equal(result.error, undefined);
          assert.deepEqual(checkArgs('deploy'), [`-d ${DEPLOYMENT}`]);
        },
      );
    });

    it('updates an existing active deployment', async (run) => {
      const mocked = mockDeployments({ active: true });

      await mockClasp(
        {
          'list-deployments': mocked.code,
          redeploy: '',
        },
        async (checkArgs) => {
          const result = await test(() => run(env));
          assert.equal(result.error, undefined);

          assert.deepEqual(checkArgs('redeploy'), [
            `-d ${DEPLOYMENT} ${mocked.activeID}`,
          ]);
        },
      );
    });

    it('can push code before deploying', async (run) => {
      await mockClasp(
        {
          deploy: '',
          'list-deployments': mockDeployments().code,
          push: '',
        },
        async (checkArgs) => {
          const result = await test(() => run(env, '--push-before'));

          assert.equal(result.error, undefined);
          assert.deepEqual(checkArgs('push'), ['']);
          assert.deepEqual(checkArgs('deploy'), [`-d ${DEPLOYMENT}`]);
        },
      );
    });

    it('can open the app after deploying', async (run) => {
      const mocked = mockDeployments({ active: true });

      await mockClasp(
        {
          'list-deployments': mocked.code,
          'open-web-app': '',
          redeploy: '',
        },
        async (checkArgs) => {
          const result = await test(() => run(env, '--open-after'));

          assert.equal(result.error, undefined);

          assert.deepEqual(checkArgs('redeploy'), [
            `-d ${DEPLOYMENT} ${mocked.activeID}`,
          ]);

          assert.deepEqual(checkArgs('open-web-app'), [mocked.activeID]);
        },
      );
    });
  });
});
