import { testCommand } from '../tests/commands.ts';
import { assert, mockClasp } from '../tests.ts';
import { VERSION } from '../version.ts';
import versions from './versions.ts';

testCommand(versions, 'versions', (it) => {
  it('reports the clasp and claspenv versions', async (run) => {
    await mockClasp(
      { '--version': "console.log('3.4.1');" },
      async (checkArgs) => {
        const result = await run();

        assert.equal(result.error, undefined);
        assert.deepEqual(checkArgs('--version'), ['']);

        assert.equal(
          result.stdout.trim(),
          `clasp: 3.4.1\nclaspenv: ${VERSION}`,
        );
      },
    );
  });
});
