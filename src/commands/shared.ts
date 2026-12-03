import C, {
  type Command,
  type CommandGroup,
  type CommandTree,
  OperationalError,
} from 'larkspur';
import { withScriptID } from '../clasp/config.ts';
import { buildContext } from '../context.ts';
import { ENVIRONMENTS, type Environment } from '../types.ts';

export { C, OperationalError };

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
