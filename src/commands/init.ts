import C, { OperationalError } from 'larkspur';
import { saveConfig } from '../config.ts';
import { buildContext } from '../context.ts';
import { promptUser } from '../input.ts';
import { type ClaspenvConfig, CORE_ENVIRONMENTS } from '../types.ts';

export default C('Initialize a claspenv project', async () => {
  const context = buildContext();
  const config: ClaspenvConfig = {};

  const file = context.paths.claspenvConfig;

  if (context.isClaspenvProject()) {
    throw new OperationalError(
      'You must clear your existing claspenv configuration files to re-initialize',
    );
  }

  console.log('Please enter the script IDs for each environment:\n');

  for (const env of [...CORE_ENVIRONMENTS].sort()) {
    config[env] = {
      script_id: await promptUser(`${env}: `),
    };
  }

  saveConfig(file, config);

  console.log('\nA claspenv configuration file was created:');
  console.log(file);
});
