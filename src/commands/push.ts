import { runClasp } from '../clasp/cli.ts';
import { command, scopeCommands } from './shared.ts';

export default scopeCommands('Push code', (env, run) =>
  command((C) => C(`Push code to ${env}`, () => run(() => runClasp('push')))),
);
