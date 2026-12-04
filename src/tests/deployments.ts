import { DEPLOYMENT } from '../types.ts';

/**
 * Generate code to mock deployments
 */
export function mockDeployments({
  activeID,
}: {
  activeID?: string;
} = {}): string {
  const deployments = [
    'Found 3 deployments.',
    '- alfa @HEAD',
    `- bravo @4 - ${DEPLOYMENT}-bravo`,
  ];

  if (activeID) {
    deployments.push(`- ${activeID} @1 - ${DEPLOYMENT}`);
  }

  return `console.log(${JSON.stringify(deployments.join('\n'))});`;
}
