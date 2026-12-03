import C from 'larkspur';
import { runClasp } from '../clasp/cli.ts';
import {
  getActiveDeploymentID,
  openActiveDeployment,
} from '../clasp/deployments.ts';
import { DEPLOYMENT, type Environment } from '../types.ts';
import { scopeCommands } from './shared.ts';

export default scopeCommands('Deploy to an environment', (env, run) =>
  C(
    `Deploy to ${env}`,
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
  console.log(`Create active deployment: ${DEPLOYMENT}`);
  runClasp('deploy', '-d', DEPLOYMENT);

  console.log(
    `Active deployment created for ${environment}.\n\n`,
    `If you wish to use to an existing deployment, rename your preferred deployment to "${DEPLOYMENT}" and archive or rename the existing "${DEPLOYMENT}" deployment.`,
  );
}

/**
 * Release code using an existing deployment
 */
function redeploy(deployment: string) {
  console.log(`Update existing deployment: ${DEPLOYMENT}`);

  runClasp('redeploy', '-d', DEPLOYMENT, deployment);
}
