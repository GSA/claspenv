import { generateID } from '../tests/ids.ts';
import { assert, describe, it } from '../tests.ts';
import { validateScriptID } from './ids.ts';

function rejectID(id: string): never {
  throw new Error(`Invalid script ID: ${id}`);
}

describe('validateScriptID', () => {
  const id = generateID('script');

  it('accepts a valid script ID', () => {
    const alfa = generateID('alfa');
    const bravo = generateID('bravo');

    assert.equal(validateScriptID(alfa, rejectID), alfa);
    assert.equal(validateScriptID(bravo, rejectID), bravo);
  });

  it('trims leading and trailing whitespace', () => {
    assert.equal(validateScriptID(` \t${id}\r\n`, rejectID), id);
  });

  for (const [description, input] of [
    ['blank input', ' \t '],
    ['a short ID', id.slice(0, 4)],
    ['embedded whitespace', `${id.slice(0, 12)} ${id.slice(12)}`],
    ['an invalid character', `${id}!`],
  ] as const) {
    it(`rejects ${description}`, () => {
      assert.throws(() => validateScriptID(input, rejectID), {
        message: `Invalid script ID: ${JSON.stringify(input)}`,
      });
    });
  }
});
