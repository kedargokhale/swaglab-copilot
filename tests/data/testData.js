/**
 * Sample test data for use in tests
 */
const testData = {
  urls: {
    example: 'https://example.com',
    swagDemoApp: 'https://www.saucedemo.com/',
  },
  users: {
    validUser: {
      username: 'testuser@example.com',
      password: 'TestPassword123!',
    },
    invalidUser: {
      username: 'invalid@example.com',
      password: 'wrongpassword',
    },
    swagDemoUser: {
      username: 'standard_user',
      password: 'secret_sauce',
    },
  },
  timeouts: {
    short: 5000,
    medium: 10000,
    long: 30000,
  },
};

module.exports = testData;
