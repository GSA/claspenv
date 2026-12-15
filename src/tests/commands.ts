import fs from 'node:fs';
import { type Command, testCommand as testLarkspurCommand } from 'larkspur';
import type { ClaspConfig } from '../clasp/config.ts';
import { saveConfig } from '../config.ts';
import { buildContext, type Context } from '../context.ts';
import { describe, it, useTempDir } from '../tests.ts';
import {
  type ClaspenvConfig,
  ENVIRONMENTS,
  type Environment,
  SHARED_ENVIRONMENTS,
} from '../types.ts';

/**
 * A function that tests a command
 */
type CommandTester = (
  ...args: string[]
) => ReturnType<typeof testLarkspurCommand>;

/**
 * A definition for a command test
 */
type CommandTest = (
  run: CommandTester,
  context: { cwd: string; context: Context },
) => Promise<void>;

/**
 * Allow a caller to define tests for a command
 */
export function testCommand(
  command: Command,
  name: string,
  defineTests: (
    defineTest: (description: string, use: CommandTest) => void,
  ) => void,
): void {
  const run: CommandTester = (...args) => testLarkspurCommand(command, args);

  describe(`commands/${name}`, () => {
    defineTests((description, use) => {
      it(description, () =>
        useTempDir(async (cwd): Promise<void> => {
          const originalDir = process.cwd();
          process.chdir(cwd);

          try {
            await use(run, { cwd, context: buildContext({ cwd }) });
          } finally {
            process.chdir(originalDir);
          }
        }),
      );
    });
  });
}

/**
 * Test a scoped command in each environment
 */
export function withEnvironments(
  define: (
    environment: Environment,
    test: <T>(use: () => Promise<T>) => Promise<T>,
  ) => void,
): void {
  const clasp: ClaspConfig = { scriptId: 'clasp' };
  const local: ClaspenvConfig = { local: { script_id: 'local' } };

  const shared = SHARED_ENVIRONMENTS.reduce<ClaspenvConfig>((p, e) => {
    p[e] = { script_id: e };
    return p;
  }, {});

  for (const environment of ENVIRONMENTS) {
    describe(environment, () => {
      define(environment, async <T>(use: () => Promise<T>): Promise<T> => {
        const { paths } = buildContext();

        saveConfig(paths.claspenvConfig, shared);
        saveConfig(paths.localClaspenvConfig, local);
        fs.writeFileSync(paths.claspConfig, JSON.stringify(clasp));

        return use();
      });
    });
  }
}
