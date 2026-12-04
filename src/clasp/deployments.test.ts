import { mockDeployments } from '../tests/deployments.ts';
import { assert, describe, it, mockClasp } from '../tests.ts';
import { getActiveDeploymentID, openDeployment } from './deployments.ts';

describe('clasp/deployments', () => {
  describe('getActiveDeploymentID', () => {
    it('returns undefined when the listing has no active deployment', () =>
      mockClasp({ 'list-deployments': mockDeployments() }, () => {
        assert.equal(getActiveDeploymentID(), undefined);
      }));

    it('returns the ID of the active deployment', () =>
      mockClasp(
        { 'list-deployments': mockDeployments({ activeID: 'testing' }) },
        () => {
          assert.equal(getActiveDeploymentID(), 'testing');
        },
      ));
  });

  describe('openDeployment', () => {
    it('opens the requested web app', () =>
      mockClasp({ 'open-web-app': '' }, (checkArgs) => {
        openDeployment('test-id');
        assert.deepEqual(checkArgs('open-web-app'), ['test-id']);
      }));
  });
});
