/*
    Initial test
        - Test execution pipeline
        - Use Node.js's built-in test runner to avoid installing additional testing frameworks
        - Understand the relationship between test results and workflow status
*/


const { test } = require('node:test');      //provides the built-in testing functionality
const assert = require('node:assert');      //provides assertions for checking expected results

test('basic arithmetic works correctly', () => {      //defines an individual test  
    const result = 1 + 2;
    assert.strictEqual(result, 3);          //checks whether the actual result matches the expected result
});


//Note: GitHub Actions doesn't inherently know whether an application is correct. It relies on the configured commands and their exit codes to determine whether execution succeeded.