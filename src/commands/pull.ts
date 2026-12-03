import { runClasp } from '../clasp/cli.ts';
import { command, scopeCommands } from './shared.ts';

export default scopeCommands('Pull code', (env, run) =>
  command((C) => C(`Pull code from ${env}`, () => run(() => runClasp('pull')))),
);
