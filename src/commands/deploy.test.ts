import { testCommand, withEnvironments } from '../tests/commands.ts';
import { mockDeployments } from '../tests/deployments.ts';
import { assert, mockClasp } from '../tests.ts';
import { ACTIVE_DEPLOYMENT } from '../types.ts';
import { createDeploy } from './deploy.ts';

let response = 'y';
const deploy = createDeploy(async () => response);

testCommand(deploy, 'deploy', (it) => {
  withEnvironments((env, test) => {
    if (env === 'local') {
      it('deploys without prompting', async (run) => {
        response = 'n';

        try {
          await mockClasp(
            { deploy: '', 'list-deployments': mockDeployments().code },
            async (checkArgs) => {
              const result = await test(() => run(env));

              assert.equal(result.error, undefined);

              assert.deepEqual(checkArgs('deploy'), [
                `-d ${ACTIVE_DEPLOYMENT}`,
              ]);
            },
          );
        } finally {
          response = 'y';
        }
      });
    } else {
      it('aborts if the user cancels deployment', async (run) => {
        response = 'n';

        try {
          await mockClasp(
            { push: '', 'list-deployments': mockDeployments().code },
            async (checkArgs) => {
              const result = await test(() => run(env, '--push-before'));

              assert.equal(result.error, undefined);
              assert.deepEqual(checkArgs('push'), []);
            },
          );
        } finally {
          response = 'y';
        }
      });
    }

    it('creates a new active deployment', async (run) => {
      await mockClasp(
        { deploy: '', 'list-deployments': mockDeployments().code },
        async (checkArgs) => {
          const result = await test(() => run(env));

          assert.equal(result.error, undefined);
          assert.deepEqual(checkArgs('deploy'), [`-d ${ACTIVE_DEPLOYMENT}`]);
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
            `-d ${ACTIVE_DEPLOYMENT} ${mocked.activeID}`,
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
          assert.deepEqual(checkArgs('deploy'), [`-d ${ACTIVE_DEPLOYMENT}`]);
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
            `-d ${ACTIVE_DEPLOYMENT} ${mocked.activeID}`,
          ]);

          assert.deepEqual(checkArgs('open-web-app'), [mocked.activeID]);
        },
      );
    });
  });
});
