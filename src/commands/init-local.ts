import { saveConfig } from '../config.ts';
import { buildContext } from '../context.ts';
import { command } from './shared.ts';

export default command((C) =>
  C(
    'Create a local config file',
    { 'script-id': C.flag('string', 'A script ID', { required: true }) },
    (flags) => {
      const file = buildContext().file('localClaspenvConfig');
      const scriptID = flags['script-id'];

      saveConfig(file.path, {
        local: { script_id: scriptID },
      });

      console.log(`Created a local configuration: ${file.name}`);
    },
  ),
);
