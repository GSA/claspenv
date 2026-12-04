import { testCommand, withEnvironments } from '../tests/commands.ts';
import { assert, mockClasp } from '../tests.ts';
import pull from './pull.ts';

testCommand(pull, 'pull', (it) => {
  withEnvironments((env, test) => {
    it(`pulls from ${env}`, async (run) => {
      await mockClasp({ pull: '' }, async (checkArgs) => {
        const result = await test(() => run(env));

        assert.equal(result.error, undefined);
        assert.deepEqual(checkArgs('pull'), ['']);
      });
    });
  });
});
