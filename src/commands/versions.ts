import { captureClaspOutput } from '../clasp/cli.ts';
import { VERSION } from '../version.ts';
import { C } from './shared.ts';

export default C('Show tool versions', () => {
  const clasp = captureClaspOutput('--version').trim();

  console.log(`clasp: ${clasp}`);
  console.log(`claspenv: ${VERSION}`);
});
