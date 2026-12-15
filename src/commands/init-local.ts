import { validateScriptID } from '../clasp/ids.ts';
import { saveConfig } from '../config.ts';
import { buildContext } from '../context.ts';
import { C, OperationalError } from './shared.ts';

export default C(
  'Create a local config file',
  { 'script-id': C.flag('string', 'A script ID', { required: true }) },
  (flags) => {
    const file = buildContext().file('localClaspenvConfig');

    const scriptID = validateScriptID(flags['script-id'], (id) => {
      throw new OperationalError(`Invalid script ID: ${id}`);
    });

    saveConfig(file.path, {
      local: { script_id: scriptID },
    });

    console.log(`Created a local configuration: ${file.name}`);
  },
);
