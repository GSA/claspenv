import { DEPLOYMENT } from '../types.ts';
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
 * Open a deployed web app in a browser
 */
export function openDeployment(id: string): void {
  runClasp('open-web-app', id);
}
