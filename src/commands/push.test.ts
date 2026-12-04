import { testCommand, withEnvironments } from '../tests/commands.ts';
import { assert, mockClasp } from '../tests.ts';
import push from './push.ts';

testCommand(push, 'push', (it) => {
  withEnvironments((env, test) => {
    it(`pushes to ${env}`, async (run) => {
      await mockClasp({ push: '' }, async (checkArgs) => {
        const result = await test(() => run(env));

        assert.equal(result.error, undefined);
        assert.deepEqual(checkArgs('push'), ['']);
      });
    });
  });
});
