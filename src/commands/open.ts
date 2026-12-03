import { openActiveDeployment } from '../clasp/deployments.ts';
import { command, scopeCommands } from './shared.ts';

export default scopeCommands('Open the deployed app in a browser', (env, run) =>
  command((C) =>
    C(`Open the ${env} app`, () => run(() => openActiveDeployment(env))),
  ),
);
