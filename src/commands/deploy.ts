import C from 'larkspur';
import { runClasp } from '../clasp/cli.ts';
import {
  getActiveDeploymentID,
  openActiveDeployment,
} from '../clasp/deployments.ts';
import { DEPLOYMENT, type Environment } from '../types.ts';
import { scopeCommands } from './shared.ts';

export default scopeCommands('Deploy to the environment', (env, run) =>
  C(
    `Deploy to the ${env} environment`,
    {
      'push-before': C.flag('boolean', 'Push before deploying', {
        default: false,
      }),
      'open-after': C.flag('boolean', 'Open the application after deploying', {
        default: false,
      }),
    },
    (flags) =>
      run(() => {
        const active = getActiveDeploymentID();

        if (flags['push-before']) {
          console.log(`Pushing to ${env} before deployment...`);
          runClasp('push');
        }

        if (active) {
          redeploy(active);
        } else {
          deploy(env);
        }

        if (flags['open-after']) {
          openActiveDeployment(env);
        }
      }),
  ),
);

/**
 * Create a new deployment for an environment
 */
function deploy(environment: Environment) {
  console.log('No active deployments found, creating new active deployment...');

  runClasp('deploy', '-d', DEPLOYMENT);

  console.log(
    `Active deployment created for ${environment} environment.\n\n`,
    'If you wish to use to another existing deployment,\n',
    `rename preferred deployment to "${DEPLOYMENT}" and archive or rename the existing "${DEPLOYMENT}" deployment.\n`,
  );
}

/**
 * Deploy code to an existing deployment
 */
function redeploy(deployment: string) {
  console.log('Found active claspenv deployment, redeploying');

  runClasp('redeploy', '-d', DEPLOYMENT, deployment);
}
