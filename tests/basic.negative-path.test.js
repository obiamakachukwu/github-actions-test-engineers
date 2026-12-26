
/*
    Negative-path test
        - Verify that the test runner detects an incorrect expectation
        - Demonstrate how a failed assertion affects the CI workflow
*/


const { test } = require('node:test');
const assert = require('node:assert');

test('basic arithmetic detects an incorrect expected result', () => {
    const result = 1 + 2;

    assert.strictEqual(result, 12);
});