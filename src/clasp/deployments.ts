import { ACTIVE_DEPLOYMENT } from '../types.ts';
import { captureClaspOutput, runClasp } from './cli.ts';

/**
 * Get the active deployment ID for the currently set environment
 */
export function getActiveDeploymentID(): string | undefined {
  const line = captureClaspOutput('list-deployments')
    .split('\n')
    .map((l) =>
      l
        .split('- ')
        .map((f) => f.trim())
        .filter(Boolean),
    )
    .find(([_, label]) => label === ACTIVE_DEPLOYMENT);

  return line?.[0]?.split(' ')[0];
}

/**
 * Open a deployed web app in a browser
 */
export function openDeployment(id: string): void {
  runClasp('open-web-app', id);
}
