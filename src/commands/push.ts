import { runClasp } from '../clasp/cli.ts';
import { C, scopeCommands } from './shared.ts';

export default scopeCommands('Push code', (env, run) =>
  C(`Push code to ${env}`, () => run(() => runClasp('push'))),
);
