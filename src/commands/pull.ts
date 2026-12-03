import C from 'larkspur';
import { runClasp } from '../clasp/cli.ts';
import { scopeCommands } from './shared.ts';

export default scopeCommands('Pull code', (env, run) =>
  C(`Pull code from ${env}`, () => run(() => runClasp('pull'))),
);
