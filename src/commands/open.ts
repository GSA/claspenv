import C from 'larkspur';
import { openActiveDeployment } from '../clasp/deployments.ts';
import { scopeCommands } from './shared.ts';

export default scopeCommands('Open the deployed app in a browser', (env, run) =>
  C(`Open the ${env} app`, () => run(() => openActiveDeployment(env))),
);
