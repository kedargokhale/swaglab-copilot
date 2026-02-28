const { test, expect } = require('@playwright/test');
const testData = require('./data/testData');
const LoginPage = require('./pages/LoginPage');

test.describe('Login Tests', () => {
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto(testData.urls.swagDemoApp);
  });

  test('should login with valid credentials and verify header', async () => {
    // Login with valid credentials
    await loginPage.login(
      testData.users.swagDemoUser.username,
      testData.users.swagDemoUser.password
    );

    // Verify header is "Swag Labs"
    const headerText = await loginPage.getHeaderTitle();
    expect(headerText).toContain('Swag Labs');
  });

  test('should display header after successful login', async () => {
    // Perform login
    await loginPage.login(
      testData.users.swagDemoUser.username,
      testData.users.swagDemoUser.password
    );

    // Verify that header is visible
    const isHeaderVisible = await loginPage.isHeaderVisible('Swag Labs');
    expect(isHeaderVisible).toBeTruthy();
  });
});
