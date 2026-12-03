import { assert, describe, it, mockClasp } from '../tests.ts';
import { captureClaspOutput, runClasp } from './cli.ts';

describe('clasp/cli', () => {
  describe('captureClaspOutput', () => {
    it('captures output', () =>
      mockClasp(
        { pull: 'console.log(process.argv.slice(2).join("-"));' },
        () => {
          assert.equal(
            captureClaspOutput('pull', 'bravo').trim(),
            'pull-bravo',
          );
        },
      ));

    it('throws if the command fails', () =>
      mockClasp({ deploy: 'process.exit(2);' }, () => {
        assert.throws(
          () => captureClaspOutput('deploy'),
          /Error running clasp deploy: 2/,
        );
      }));

    it('rejects an unexpected command before running the mock source', () =>
      mockClasp({ pull: 'process.exit(0);' }, () => {
        assert.throws(
          () => captureClaspOutput('push'),
          /Unexpected clasp command: push/,
        );
      }));
  });

  describe('runClasp', () => {
    it('runs an interactive command', () =>
      mockClasp({ push: '', deploy: '' }, (checkArgs) => {
        assert.deepEqual(checkArgs('push'), []);

        runClasp('push', 'dev');
        runClasp('push', 'stage');
        runClasp('deploy', 'stage', '--push-before');

        assert.deepEqual(checkArgs('push'), ['dev', 'stage']);
        assert.deepEqual(checkArgs('deploy'), ['stage --push-before']);
      }));

    it('throws if the clasp command fails', () =>
      mockClasp({ deploy: 'process.exit(1);' }, () => {
        assert.throws(
          () => runClasp('deploy'),
          /Error running clasp deploy: 1/,
        );
      }));
  });
});
