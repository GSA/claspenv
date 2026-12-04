import type { Deployment } from '../clasp/deployments.ts';
import { ACTIVE_DEPLOYMENT } from '../types.ts';
import { generateID } from './ids.ts';

/**
 * A mocked list of deployments
 */
type MockedDeployments = {
  activeID: string | null;
  code: string;
};

/**
 * Generate code to mock deployments
 */
export function mockDeployments({
  active = false,
}: {
  active?: boolean;
} = {}): MockedDeployments {
  const deployments: Deployment[] = [
    { deploymentId: generateID('a') },
    {
      deploymentId: generateID('b'),
      description: `${ACTIVE_DEPLOYMENT}-bravo`,
    },
  ];

  let activeID: string | null = null;

  if (active) {
    activeID = generateID('c');

    deployments.push({
      deploymentId: activeID,
      description: ACTIVE_DEPLOYMENT,
    });
  }

  return {
    activeID,
    code: `console.log(${JSON.stringify(JSON.stringify(deployments))});`,
  };
}
