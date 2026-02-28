const BasePage = require('./BasePage');

/**
 * Order Confirmation Page Object - Contains order confirmation operations
 */
class OrderConfirmationPage extends BasePage {
  // Selectors
  selectors = {
    completeHeader: '.complete-header', // Main header "Thank you for your order!"
    completeText: '.complete-text',      // Body text with dispatch message
    backHomeButton: '[data-test="back-to-products"]', // Back Home button
  };

  /**
   * Get confirmation message text (from header)
   * @returns {Promise<string>} Confirmation message
   */
  async getConfirmationMessage() {
    return await this.getText(this.selectors.completeHeader);
  }

  /**
   * Verify thank you message is displayed
   * @param {string} expectedMessage - Expected message text
   * @returns {Promise<boolean>} True if message is visible
   */
  async isThankYouMessageDisplayed(expectedMessage) {
    const message = await this.getConfirmationMessage();
    return message && message.includes(expectedMessage);
  }

  /**
   * Verify the full order confirmation text is displayed
   * @returns {Promise<string>} Full confirmation text
   */
  async getFullConfirmationText() {
    const headerText = await this.getText(this.selectors.completeHeader);
    const bodyText = await this.getText(this.selectors.completeText);
    return `${headerText}\n${bodyText}`;
  }

  /**
   * Check if Back Home button is displayed
   * @returns {Promise<boolean>} True if Back Home button is visible
   */
  async isBackHomeButtonDisplayed() {
    return await this.isVisible(this.selectors.backHomeButton);
  }

  /**
   * Click Back Home button
   */
  async clickBackHome() {
    await this.click(this.selectors.backHomeButton);
    await this.waitForNav();
  }
}

module.exports = OrderConfirmationPage;
