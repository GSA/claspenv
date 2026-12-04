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
  const output = captureClaspOutput('list-deployments', '--json');
  const deployments: unknown = JSON.parse(output);

  if (!Array.isArray(deployments)) {
    throw new Error('Expected a JSON array of deployments');
  }

  for (const deployment of deployments as unknown[]) {
    if (!isRecord(deployment)) {
      continue;
    }

    const { description, deploymentId } = deployment;

    if (description !== ACTIVE_DEPLOYMENT) {
      continue;
    } else if (typeof deploymentId !== 'string') {
      throw new Error('Active Clasp deployment is missing a deployment ID');
    }

    return deploymentId;
  }

  return undefined;
}

/**
 * Open a deployed web app in a browser
 */
export function openDeployment(id: string): void {
  runClasp('open-web-app', id);
}
