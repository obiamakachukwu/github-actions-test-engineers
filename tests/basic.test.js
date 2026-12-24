/*
    Initial pipeline execution test
*/
const { test } = require('node:test');      //provides the built-in testing functionality
const assert = require('node:assert');      //provides assertions for checking expected results

test('basic arithmetic works correctly', () => {      //defines an individual test  
    const result = 2 + 3;

    assert.strictEqual(result, 5);          //checks whether the actual result matches the expected result
});