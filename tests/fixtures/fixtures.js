const { test } = require('@playwright/test');

/**
 * Custom fixtures for common test setup and teardown
 */
const customTest = test.extend({
  /**
   * Fixture: Log test info
   */
  testInfo: [async ({ }, use) => {
    console.log('Test started');
    await use();
    console.log('Test completed');
  }, { option: true }],
});

module.exports = { customTest };
