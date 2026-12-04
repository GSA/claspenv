import { spawnSync } from 'node:child_process';
import { assert, describe, it } from './tests.ts';
import { userRejected } from './ui.ts';

describe('promptUser', () => {
  function testPrompt(input: string): string {
    const moduleURL = new URL('./ui.ts', import.meta.url).href;

    const result = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        [
          `import { promptUser } from ${JSON.stringify(moduleURL)};`,
          "console.log(JSON.stringify(await promptUser('ID:')));",
        ].join('\n'),
      ],
      { encoding: 'utf8', input, timeout: 5000 },
    );

    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);

    return result.stdout.trim();
  }

  it('returns the submitted answer', () => {
    assert.equal(testPrompt('test-script\n'), 'ID: "test-script"');
  });

  it('returns null when stdin closes before an answer', () => {
    assert.equal(testPrompt(''), 'ID: null');
  });
});

describe('userRejected', () => {
  it('accepts lowercase and uppercase y', async () => {
    for (const response of ['y', 'Y']) {
      assert.equal(
        await userRejected(async (question) => {
          assert.equal(question, 'Continue? (y/N):');
          return response;
        }, 'Continue?'),
        false,
      );
    }
  });

  for (const [description, response] of [
    ['an explicit no', 'n'],
    ['an empty response', ''],
    ['an unexpected response', 'yes'],
    ['a cancelled prompt', null],
  ] as const) {
    it(`rejects ${description}`, async () => {
      assert.equal(await userRejected(async () => response, 'Continue?'), true);
    });
  }
});
