import { assert, describe, it } from './tests.ts';
import { isRecord } from './utils.ts';

describe('utils', () => {
  describe('isRecord', () => {
    it('accepts plain objects', () => {
      assert.equal(isRecord({}), true);
      assert.equal(isRecord({ scriptId: 'test' }), true);
    });

    it('accepts objects with a null prototype', () => {
      assert.equal(isRecord(Object.create(null)), true);
    });

    it('rejects object-like primitives', () => {
      for (const input of [null, undefined, '', 0, false, Symbol(), () => 0]) {
        assert.equal(isRecord(input), false, JSON.stringify(input));
      }
    });

    it('rejects arrays and objects with custom prototypes', () => {
      for (const input of [
        [],
        new Date(0),
        new Map(),
        Object.create({ inherited: true }),
      ]) {
        assert.equal(isRecord(input), false, JSON.stringify(input));
      }
    });
  });
});
