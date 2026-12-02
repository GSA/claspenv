import { assert, describe, it, mockClasp } from '../tests.ts';
import { DEPLOYMENT } from '../types.ts';
import { getActiveDeploymentID, openActiveDeployment } from './deployments.ts';

const ACTIVE_ID =
  'AKfycbz9UhwnGBN2_sF0UUJOlVVsyb08E_gyiUuY1A4OM88H0bK-oFBqaGIZDBpckoF2rmdIXQ';

const DEPLOYMENTS = [
  'Found 3 deployments.',
  '- AKfycbyq42bldZZSe71YH9TJ5FjSUzWXbAbRlwsrdzoeDMRr @HEAD',
  '- AKfycbwB1MLj9pxLcwThiVoTzxwFfuqhvqYlWMzfOVfyyw8FEjLogFaWrAguZRQdKi6Lrop2 @4 - Test',
];

function listDeploymentsSource(description: string): string {
  const output = [...DEPLOYMENTS, `- ${ACTIVE_ID} @1 - ${description}`].join(
    '\n',
  );

  return `console.log(${JSON.stringify(output)});`;
}

describe('clasp/deployments', () => {
  describe('getActiveDeploymentID', () => {
    it('returns null when the listing has no active deployment', () =>
      mockClasp({ 'list-deployments': listDeploymentsSource('Test') }, () => {
        assert.equal(getActiveDeploymentID(), null);
      }));

    it('returns the ID of the active deployment', () =>
      mockClasp(
        { 'list-deployments': listDeploymentsSource(DEPLOYMENT) },
        () => {
          assert.equal(getActiveDeploymentID(), ACTIVE_ID);
        },
      ));
  });

  describe('openActiveDeployment', () => {
    it('opens the web app for the active deployment', () =>
      mockClasp(
        {
          'list-deployments': listDeploymentsSource(DEPLOYMENT),
          'open-web-app': '',
        },
        () => {
          openActiveDeployment('dev');
        },
      ));

    it('throws when the environment has no active deployment', () =>
      mockClasp({ 'list-deployments': listDeploymentsSource('Test') }, () => {
        assert.throws(() => openActiveDeployment('dev'), {
          message: 'No active deployment found for the dev environment',
        });
      }));
  });
});
