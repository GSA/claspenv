import { testCommand, withEnvironments } from '../tests/commands.ts';
import { assert, mockClasp } from '../tests.ts';
import { createPush } from './push.ts';

let response = 'n';
const push = createPush(async () => response);

testCommand(push, 'push', (it) => {
  withEnvironments((env, test) => {
    if (env === 'local') {
      it('pushes code without prompting', async (run) => {
        response = 'n';

        await mockClasp({ push: '' }, async (checkArgs) => {
          const result = await test(() => run(env));

          assert.equal(result.error, undefined);
          assert.deepEqual(checkArgs('push'), ['']);
        });
      });
    } else {
      it('skips pushing when rejected', async (run) => {
        response = 'n';

        await mockClasp({ push: '' }, async (checkArgs) => {
          const result = await test(() => run(env));

          assert.equal(result.error, undefined);
          assert.deepEqual(checkArgs('push'), []);
        });
      });
    }

    it('pushes code when confirmed', async (run) => {
      response = 'y';

      await mockClasp({ push: '' }, async (checkArgs) => {
        const result = await test(() => run(env));

        assert.equal(result.error, undefined);
        assert.deepEqual(checkArgs('push'), ['']);
      });
    });
  });
});
