import { ACTIVE_DEPLOYMENT } from '../types.ts';
import { isRecord } from '../utils.ts';
import { captureClaspOutput, runClasp } from './cli.ts';

/**
 * The shape of a deployment in the JSON output of list-deployments
 */
export type Deployment = {
  deploymentId: string;
  description?: string;
};

/**
 * Get the active deployment ID for the current environment
 */
export function getActiveDeploymentID(): string | undefined {
  const deployments = JSON.parse(
    captureClaspOutput('list-deployments', '--json'),
  );

  if (!Array.isArray(deployments)) {
    throw new Error('Expected a JSON array of deployments');
  }

  return deployments
    .filter((d): d is Deployment => {
      return isRecord(d) && typeof (d as Deployment).deploymentId === 'string';
    })
    .find((d) => d.description === ACTIVE_DEPLOYMENT)?.deploymentId;
}

/**
 * Open a deployed web app in a browser
 */
export function openDeployment(id: string): void {
  runClasp('open-web-app', id);
}
