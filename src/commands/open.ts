import { getActiveDeploymentID, openDeployment } from '../clasp/deployments.ts';
import { C, OperationalError, scopeCommands } from './shared.ts';

export default scopeCommands('Open the deployed app in a browser', (env, run) =>
  C(
    `Open the ${env} app`,
    {
      'dry-run': C.flag(
        'boolean',
        'Show the active deployment that would be opened',
      ),
    },
    (flags) =>
      run(() => {
        const id = getActiveDeploymentID();

        if (!id) {
          throw new OperationalError(`No active deployment found for ${env}`);
        }

        if (flags['dry-run']) {
          console.log(`Active deployment: ${id}`);
        } else {
          openDeployment(id);
        }
      }),
  ),
);
