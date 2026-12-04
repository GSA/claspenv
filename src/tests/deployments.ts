import { generateID } from '../tests/ids.ts';
import { ACTIVE_DEPLOYMENT } from '../types.ts';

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
  const deployments = [
    'Found 3 deployments.',
    `- ${generateID('a')} @HEAD`,
    `- ${generateID('b')} @4 - ${ACTIVE_DEPLOYMENT}-bravo`,
  ];

  let activeID: string | null = null;

  if (active) {
    activeID = generateID('c');
    deployments.push(`- ${activeID} @1 - ${ACTIVE_DEPLOYMENT}`);
  }

  return {
    activeID,
    code: `console.log(${JSON.stringify(deployments.join('\n'))});`,
  };
}
