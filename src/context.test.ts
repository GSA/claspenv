import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildContext } from './context.ts';
import { assert, describe, it, useTempDir } from './tests.ts';

describe('context', () => {
  describe('buildContext', () => {
    it('builds paths from an explicit root', () =>
      useTempDir((root) => {
        assert.equal(
          buildContext({ cwd: root }).paths.claspConfig,
          join(root, '.clasp.json'),
        );
      }));

    it('builds paths from the current working directory by default', () => {
      assert.equal(
        buildContext().paths.claspConfig,
        join(process.cwd(), '.clasp.json'),
      );
    });
  });

  describe('Context', () => {
    describe('.isClaspenvProject', () => {
      it('returns false when no files are present', () =>
        useTempDir((root) => {
          const context = buildContext({ cwd: root });

          assert.equal(context.isClaspenvProject(), false);
          writeFileSync(join(root, '.clasp.json'), '{}');
          assert.equal(context.isClaspenvProject(), false);
        }));

      it('treats any claspenv config file as a sign of a project', () => {
        useTempDir((cwd) => {
          const context = buildContext({ cwd });

          writeFileSync(context.paths.localClaspenvConfig, '{}');
          assert(context.isClaspenvProject());
        });
      });
    });
  });
});
