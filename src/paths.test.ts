import { buildFilePaths } from './paths.ts';
import { assert, describe, it } from './tests.ts';

describe('paths', () => {
  describe('buildFilePaths', () => {
    it('produces absolute paths to known files', () => {
      const paths = buildFilePaths('/root');
      const files = Object.values(paths);

      assert(files.length > 0, 'no files found');

      for (const file of files) {
        assert(file.startsWith('/root'), `incorrect root: ${file}`);
        assert(file.endsWith('.json'), `incorrect extension: ${file}`);
      }
    });
  });
});
