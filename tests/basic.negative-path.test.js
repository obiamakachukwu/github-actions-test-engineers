
/*
    Negative-path test
        - Verify that an incorrect assertion throws an AssertionError
        - Confirm that expected assertion failures are handled correctly
*/


const { test } = require('node:test');
const assert = require('node:assert');

test('incorrect arithmetic expectation throws an AssertionError', () => {
    const result = 1 + 2;

    assert.throws(() => {
        assert.strictEqual(result, 12);
    }, assert.AssertionError);
});