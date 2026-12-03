import { saveConfig } from '../config.ts';
import { buildContext } from '../context.ts';
import { type ClaspenvConfig, CORE_ENVIRONMENTS } from '../types.ts';
import { promptUser } from '../ui.ts';
import { command, OperationalError } from './shared.ts';

export default command((C) =>
  C('Initialize a claspenv project', async () => {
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
      config[env] = {
        script_id: await promptUser(`${env}: `),
      };
    }

    console.log();
    saveConfig(file.path, config);

    console.log(`Created claspenv configuration: ${file.name}`);
  }),
);
