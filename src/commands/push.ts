import C from 'larkspur';
import { runClasp } from '../clasp/cli.ts';
import { scopeCommands } from './shared.ts';

export default scopeCommands('Push code', (env, run) =>
  C(`Push code to the ${env} environment`, () => run(() => runClasp('push'))),
);
