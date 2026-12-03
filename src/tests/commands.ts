import { type Command, testCommand as testLarkspurCommand } from 'larkspur';
import { buildContext, type Context } from '../context.ts';
import { describe, it, useTempDir } from '../tests.ts';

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
