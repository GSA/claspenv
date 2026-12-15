import C, {
  type Command,
  type CommandGroup,
  type CommandTree,
  OperationalError,
} from 'larkspur';
import { withScriptID } from '../clasp/config.ts';
import { buildContext } from '../context.ts';
import { ENVIRONMENTS, type Environment } from '../types.ts';
import { type Prompt, userRejected } from '../ui.ts';

export { C, OperationalError };

/**
 * Prompt the user to confirm an environment-specific action
 *
 * No prompt will be shown for an action taken against a local environment.
 */
export async function actionRejected(
  prompt: Prompt,
  env: Environment,
  action: string,
): Promise<boolean> {
  return (
    env !== 'local' &&
    (await userRejected(
      prompt,
      `Are you sure you want to ${action} to ${env}?`,
    ))
  );
}

/**
 * Define a group of commands scoped by environment
 */
export function scopeCommands(
  description: string,
  build: (env: Environment, run: (action: () => void) => void) => Command,
): CommandGroup {
  return C.group(
    description,
    [...ENVIRONMENTS].sort().reduce<CommandTree>((p, env) => {
      p[env] = build(env, (run) => {
        const context = buildContext();

        if (!context.isClaspenvProject()) {
          throw new OperationalError(
            'No claspenv configuration files were found',
          );
        }

        const config = context.loadConfig()[env];

        if (!config) {
          throw new OperationalError(
            `No claspenv configuration was found for ${env}`,
          );
        }

        withScriptID(context, config.script_id, run);
      });

      return p;
    }, {}),
  );
}
