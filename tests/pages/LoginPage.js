const BasePage = require('./BasePage');

/**
 * Login Page Object - Contains login-specific operations
 */
class LoginPage extends BasePage {
  // Selectors
  selectors = {
    usernameInput: '#user-name',
    passwordInput: '#password',
    loginButton: '#login-button',
    headerTitle: '.app_logo',
    errorMessage: '[data-test="error"]',
  };

  /**
   * Login with provided credentials
   * @param {string} username - Username for login
   * @param {string} password - Password for login
   */
  async login(username, password) {
    await this.fillInput(this.selectors.usernameInput, username);
    await this.fillInput(this.selectors.passwordInput, password);
    await this.click(this.selectors.loginButton);
    await this.waitForNav();
  }

  /**
   * Get the header title text
   * @returns {Promise<string>} Header title text
   */
  async getHeaderTitle() {
    return await this.getText(this.selectors.headerTitle);
  }

  /**
   * Check if header contains expected text
   * @param {string} expectedText - Expected header text
   * @returns {Promise<boolean>} True if header contains text
   */
  async isHeaderVisible(expectedText) {
    const headerText = await this.getHeaderTitle();
    return headerText && headerText.includes(expectedText);
  }

  /**
   * Get error message if login fails
   * @returns {Promise<string>} Error message text
   */
  async getErrorMessage() {
    if (await this.isVisible(this.selectors.errorMessage)) {
      return await this.getText(this.selectors.errorMessage);
    }
    return null;
  }
}

module.exports = LoginPage;
