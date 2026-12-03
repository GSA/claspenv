import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { saveConfig } from './config.ts';
import { buildContext } from './context.ts';
import type { File } from './paths.ts';
import { assert, describe, it, useTempDir } from './tests.ts';
import type { ClaspenvConfig } from './types.ts';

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

    it('exposes the root directory for paths', () => {
      const alfa = buildContext({ cwd: '/alfa' });
      const bravo = buildContext({ cwd: '/bravo' });

      assert.equal(alfa.root, '/alfa');
      assert.equal(bravo.root, '/bravo');
    });
  });

  describe('Context', () => {
    describe('.file', () => {
      it('exposes the name and path to a file', () => {
        assert.deepEqual<File>(
          buildContext({ cwd: '/alfa' }).file('claspConfig'),
          { name: '.clasp.json', path: '/alfa/.clasp.json' },
        );

        assert.deepEqual<File>(
          buildContext({ cwd: '/bravo' }).file('claspenvConfig'),
          {
            name: '.claspenv.config.json',
            path: '/bravo/.claspenv.config.json',
          },
        );
      });
    });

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

    describe('.loadConfig', () => {
      it('loads the core config without a local config file', () =>
        useTempDir((cwd) => {
          const context = buildContext({ cwd });
          const core: ClaspenvConfig = { dev: { script_id: 'core-dev' } };

          saveConfig(context.paths.claspenvConfig, core);
          assert.deepEqual(context.loadConfig(), core);
        }));

      it('merges the local environment into the core config', () =>
        useTempDir((cwd) => {
          const context = buildContext({ cwd });

          const core: ClaspenvConfig = {
            dev: { script_id: 'core-dev' },
            prod: { script_id: 'core-prod' },
          };

          const local: ClaspenvConfig = {
            local: { script_id: 'local-script' },
          };

          saveConfig(context.paths.claspenvConfig, core);
          saveConfig(context.paths.localClaspenvConfig, local);

          assert.deepEqual(context.loadConfig(), { ...core, ...local });
        }));
    });
  });
});
