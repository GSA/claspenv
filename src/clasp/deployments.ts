import { OperationalError } from 'larkspur';
import { DEPLOYMENT, type Environment } from '../types.ts';
import { captureClaspOutput, runClasp } from './cli.ts';

/**
 * Get the active deployment ID for the currently set environment
 */
export function getActiveDeploymentID(): string | null {
  const line = captureClaspOutput('list-deployments')
    .split('\n')
    .find((l) => l.includes(DEPLOYMENT));

  return line?.split(' ')[1]?.trim() || null;
}

/**
 * Open the actively deployed Google Apps Script application in a browser
 */
export function openActiveDeployment(environment: Environment): void {
  const id = getActiveDeploymentID();

  if (!id) {
    throw new OperationalError(
      `No active deployment was found for ${environment}`,
    );
  }

  runClasp('open-web-app', id);
}
