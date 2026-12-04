import { testCommand, withEnvironments } from '../tests/commands.ts';
import { mockDeployments } from '../tests/deployments.ts';
import { assert, mockClasp } from '../tests.ts';
import open from './open.ts';

testCommand(open, 'open', (it) => {
  withEnvironments((env, test) => {
    it(`opens the ${env} deployment`, async (run) => {
      await mockClasp(
        {
          'list-deployments': mockDeployments({ activeID: 'active' }),
          'open-web-app': '',
        },
        async (checkArgs) => {
          const result = await test(() => run(env));

          assert.equal(result.error, undefined);

          assert.deepEqual(checkArgs('list-deployments'), ['']);
          assert.deepEqual(checkArgs('open-web-app'), ['active']);
        },
      );
    });

    it(`throws an error if no ${env} deployment is found`, async (run) => {
      await mockClasp(
        {
          'list-deployments': mockDeployments(),
          'open-web-app': '',
        },
        async (checkArgs) => {
          const result = await test(() => run(env));
          assert(result.error?.message.includes(env));

          assert.deepEqual(checkArgs('list-deployments'), ['']);
          assert.deepEqual(checkArgs('open-web-app'), []);
        },
      );
    });
  });
});
