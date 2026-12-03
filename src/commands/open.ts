import { getActiveDeploymentID, openDeployment } from '../clasp/deployments.ts';
import { command, OperationalError, scopeCommands } from './shared.ts';

export default scopeCommands('Open the deployed app in a browser', (env, run) =>
  command((C) =>
    C(`Open the ${env} app`, () =>
      run(() => {
        const id = getActiveDeploymentID();

        if (!id) {
          throw new OperationalError(`No active deployment found for ${env}`);
        }

        openDeployment(id);
      }),
    ),
  ),
);
