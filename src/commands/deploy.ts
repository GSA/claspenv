import C from 'larkspur';
import { runClasp } from '../clasp/cli.ts';
import {
  getActiveDeploymentID,
  openActiveDeployment,
} from '../clasp/deployments.ts';
import { DEPLOYMENT } from '../types.ts';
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
          console.log(`Update existing deployment: ${DEPLOYMENT}`);
          runClasp('redeploy', '-d', DEPLOYMENT, active);
        } else {
          console.log(`Create active deployment: ${DEPLOYMENT}`);
          runClasp('deploy', '-d', DEPLOYMENT);
        }

        if (flags['open-after']) {
          openActiveDeployment(env);
        }
      }),
  ),
);
