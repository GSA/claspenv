import { captureClaspOutput } from '../clasp/cli.ts';
import { VERSION } from '../version.ts';
import { C } from './shared.ts';

/**
 * Known tooling versions
 */
export type Versions = {
  clasp: string;
  claspenv: string;
};

export default C(
  'Show tool versions',
  { json: C.flag('boolean', 'Use JSON output', { default: false }) },
  (flags) => {
    const versions: Versions = {
      clasp: captureClaspOutput('--version').trim(),
      claspenv: VERSION,
    };

    const message = flags.json
      ? JSON.stringify(versions, null, 2)
      : Object.entries(versions)
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n');

    console.log(message);
  },
);
