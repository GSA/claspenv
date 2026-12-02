import { assert, describe, it, mockClasp } from '../tests.ts';
import { captureClaspOutput, runClasp } from './cli.ts';

describe('clasp/cli', () => {
  describe('captureClaspOutput', () => {
    it('captures output', () =>
      mockClasp('console.log(process.argv.slice(2).join("-"));', () => {
        assert.equal(captureClaspOutput('alfa', 'bravo').trim(), 'alfa-bravo');
      }));

    it('throws if the command fails', () =>
      mockClasp('process.exit(2);', () => {
        assert.throws(
          () => captureClaspOutput('deploy'),
          /Error running clasp deploy: 2/,
        );
      }));
  });

  describe('runClasp', () => {
    it('runs an interactive command', () =>
      mockClasp('process.exit(Number(process.argv[2]));', () => {
        runClasp('0');
      }));

    it('throws if the clasp command fails', () =>
      mockClasp('process.exit(1);', () => {
        assert.throws(
          () => runClasp('deploy'),
          /Error running clasp deploy: 1/,
        );
      }));
  });
});
