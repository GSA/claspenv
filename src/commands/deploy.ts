import { runClasp } from '../clasp/cli.ts';
import { getActiveDeploymentID, openDeployment } from '../clasp/deployments.ts';
import { ACTIVE_DEPLOYMENT } from '../types.ts';
import { type Prompt, promptUser, userRejected } from '../ui.ts';
import { C, scopeCommands } from './shared.ts';

/**
 * Create a deploy command
 */
export function createDeploy(prompt: Prompt) {
  return scopeCommands('Deploy to an environment', (env, run) =>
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
      async (flags) => {
        if (
          env !== 'local' &&
          (await userRejected(
            prompt,
            `Are you sure you want to deploy to ${env}?`,
          ))
        ) {
          return;
        }

        console.log();

        run(() => {
          if (flags['push-before']) {
            runClasp('push');
            console.log();
          }

          let active = getActiveDeploymentID();

          if (active) {
            console.log(`Update existing deployment: ${ACTIVE_DEPLOYMENT}`);
            runClasp('redeploy', '-d', ACTIVE_DEPLOYMENT, active);
          } else {
            console.log(`Create active deployment: ${ACTIVE_DEPLOYMENT}`);
            runClasp('deploy', '-d', ACTIVE_DEPLOYMENT);

            active = getActiveDeploymentID();
          }

          if (flags['open-after'] && active) {
            console.log();
            openDeployment(active);
          }
        });
      },
    ),
  );
}

export default createDeploy(promptUser);
