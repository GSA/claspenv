import { mockDeployments } from '../tests/deployments.ts';
import { assert, describe, it, mockClasp } from '../tests.ts';
import { getActiveDeploymentID, openDeployment } from './deployments.ts';

describe('clasp/deployments', () => {
  describe('getActiveDeploymentID', () => {
    it('returns undefined when the listing has no active deployment', () =>
      mockClasp({ 'list-deployments': mockDeployments().code }, () => {
        assert.equal(getActiveDeploymentID(), undefined);
      }));

    it('returns the ID of the exact active deployment', () => {
      const mocked = mockDeployments({ active: true });

      return mockClasp({ 'list-deployments': mocked.code }, (checkArgs) => {
        assert.equal(getActiveDeploymentID(), mocked.activeID);
        assert.deepEqual(checkArgs('list-deployments'), ['--json']);
      });
    });

    it('throws when Clasp returns JSON that is not an array', () =>
      mockClasp({ 'list-deployments': "console.log('{}');" }, () => {
        assert.throws(getActiveDeploymentID, {
          message: 'Expected a JSON array of deployments',
        });
      }));

    it('throws when Clasp returns malformed JSON', () =>
      mockClasp({ 'list-deployments': "console.log('{');" }, () => {
        assert.throws(getActiveDeploymentID, SyntaxError);
      }));
  });

  describe('openDeployment', () => {
    it('opens the requested web app', () =>
      mockClasp({ 'open-web-app': '' }, (checkArgs) => {
        openDeployment('test-id');
        assert.deepEqual(checkArgs('open-web-app'), ['test-id']);
      }));
  });
});
