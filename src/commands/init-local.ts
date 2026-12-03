import C from 'larkspur';
import { saveConfig } from '../config.ts';
import { buildContext } from '../context.ts';

export default C(
  'Create a local config file',
  { 'script-id': C.flag('string', 'A script ID', { required: true }) },
  (flags) => {
    const file = buildContext().paths.localClaspenvConfig;
    const scriptID = flags['script-id'];

    saveConfig(file, {
      local: { script_id: scriptID },
    });

    console.log(`Created a local configuration: ${file}`);
  },
);
