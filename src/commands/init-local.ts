import C from 'larkspur';
import { saveConfig } from '../config.ts';
import { buildContext } from '../context.ts';

export default C(
  'Initialize a local configuration',
  { 'script-id': C.flag('string', 'A script ID', { required: true }) },
  (flags) => {
    const { paths } = buildContext();
    const scriptID = flags['script-id'];

    saveConfig(paths.localClaspenvConfig, {
      local: { script_id: scriptID },
    });

    console.log(`Created a local configuration with script ID: ${scriptID}`);
    console.log(paths.localClaspenvConfig);
  },
);
