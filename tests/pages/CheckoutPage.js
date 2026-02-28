const BasePage = require('./BasePage');

/**
 * Checkout Page Object - Contains checkout form operations
 */
class CheckoutPage extends BasePage {
  // Selectors
  selectors = {
    firstNameInput: '#first-name',
    lastNameInput: '#last-name',
    postalCodeInput: '#postal-code',
    continueButton: '[data-test="continue"]',
    cancelButton: '[data-test="cancel"]',
    finishButton: '[data-test="finish"]',
  };

  /**
   * Fill checkout information
   * @param {string} firstName - First name
   * @param {string} lastName - Last name
   * @param {string} postalCode - Postal code
   */
  async fillCheckoutInfo(firstName, lastName, postalCode) {
    await this.fillInput(this.selectors.firstNameInput, firstName);
    await this.fillInput(this.selectors.lastNameInput, lastName);
    await this.fillInput(this.selectors.postalCodeInput, postalCode);
  }

  /**
   * Click continue button
   */
  async clickContinue() {
    await this.click(this.selectors.continueButton);
    await this.waitForNav();
  }

  /**
   * Click finish button
   */
  async clickFinish() {
    await this.click(this.selectors.finishButton);
    await this.waitForNav();
  }

  /**
   * Click cancel button
   */
  async clickCancel() {
    await this.click(this.selectors.cancelButton);
    await this.waitForNav();
  }
}

module.exports = CheckoutPage;
