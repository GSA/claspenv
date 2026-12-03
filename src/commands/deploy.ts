import { runClasp } from '../clasp/cli.ts';
import { getActiveDeploymentID, openDeployment } from '../clasp/deployments.ts';
import { DEPLOYMENT } from '../types.ts';
import { command, scopeCommands } from './shared.ts';

export default scopeCommands('Deploy to an environment', (env, run) =>
  command((C) =>
    C(
      `Deploy to ${env}`,
      {
        'open-after': C.flag(
          'boolean',
          'Open the application after deploying',
          {
            default: false,
          },
        ),
        'push-before': C.flag('boolean', 'Push before deploying', {
          default: false,
        }),
      },
      (flags) =>
        run(() => {
          if (flags['push-before']) {
            runClasp('push');
          }

          let active = getActiveDeploymentID();

          if (active) {
            console.log(`Update existing deployment: ${DEPLOYMENT}`);
            runClasp('redeploy', '-d', DEPLOYMENT, active);
          } else {
            console.log(`Create active deployment: ${DEPLOYMENT}`);
            runClasp('deploy', '-d', DEPLOYMENT);

            active = getActiveDeploymentID();
          }

          if (flags['open-after'] && active) {
            openDeployment(active);
          }
        }),
    ),
  ),
);
