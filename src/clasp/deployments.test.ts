import { mockDeployments } from '../tests/deployments.ts';
import { assert, describe, it, mockClasp } from '../tests.ts';
import { getActiveDeploymentID, openDeployment } from './deployments.ts';

describe('clasp/deployments', () => {
  describe('getActiveDeploymentID', () => {
    it('returns undefined when the listing has no active deployment', () =>
      mockClasp({ 'list-deployments': mockDeployments().code }, () => {
        assert.equal(getActiveDeploymentID(), undefined);
      }));

    it('returns the ID of the active deployment', () => {
      const mocked = mockDeployments({ active: true });

      mockClasp({ 'list-deployments': mocked.code }, () => {
        assert.equal(getActiveDeploymentID(), mocked.activeID);
      });
    });
  });

  describe('openDeployment', () => {
    it('opens the requested web app', () =>
      mockClasp({ 'open-web-app': '' }, (checkArgs) => {
        openDeployment('test-id');
        assert.deepEqual(checkArgs('open-web-app'), ['test-id']);
      }));
  });
});
