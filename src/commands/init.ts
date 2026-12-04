import { validateScriptID } from '../clasp/ids.ts';
import { saveConfig } from '../config.ts';
import { buildContext } from '../context.ts';
import { type ClaspenvConfig, CORE_ENVIRONMENTS } from '../types.ts';
import { type Prompt, promptUser } from '../ui.ts';
import { C, OperationalError } from './shared.ts';

/**
 * Create the init command when a given input source
 */
export function createInit(prompt: Prompt) {
  return C('Initialize a claspenv project', async () => {
    const context = buildContext();
    const config: ClaspenvConfig = {};

    const file = context.file('claspenvConfig');

    if (context.isClaspenvProject()) {
      throw new OperationalError(
        'You must clear your existing configuration files to re-initialize',
      );
    }

    console.log('Enter the script ID for each environment:\n');

    for (const env of CORE_ENVIRONMENTS) {
      const scriptID = await prompt(`${env}:`);

      if (scriptID === null) {
        return;
      }

      config[env] = {
        script_id: validateScriptID(scriptID, (id) => {
          throw new OperationalError(`Invalid script ID: ${id}`);
        }),
      };
    }

    console.log();
    saveConfig(file.path, config);

    console.log(`Created claspenv configuration: ${file.name}`);
  });
}

export default createInit(promptUser);
