const BasePage = require('./BasePage');

/**
 * Inventory Page Object - Contains inventory/products page operations
 */
class InventoryPage extends BasePage {
  // Selectors
  selectors = {
    inventoryItem: '[data-test="inventory-item"]',
    inventoryItemName: '[data-test="inventory-item-name"]',
    inventoryItemPrice: '[data-test="inventory-item-price"]',
    addToCartButton: (productName) => `button[data-test="add-to-cart-${this.getProductId(productName)}"]`,
    removeFromCartButton: (productName) => `button[data-test="remove-${this.getProductId(productName)}"]`,
    cartBadge: '[data-test="shopping-cart-badge"]',
    cartLink: '[data-test="shopping-cart-link"]',
    productByName: (name) => `//div[@data-test="inventory-item"]//div[@data-test="inventory-item-name" and contains(text(), "${name}")]`,
  };

  /**
   * Get product ID based on product name
   * @param {string} productName - Name of the product
   * @returns {string} Product ID
   */
  getProductId(productName) {
    // Map product names to their IDs on saucedemo
    const productMap = {
      'Sauce Labs Backpack': 'sauce-labs-backpack',
      'Sauce Labs Bike Light': 'sauce-labs-bike-light',
      'Sauce Labs Bolt T-Shirt': 'sauce-labs-bolt-t-shirt',
      'Sauce Labs Fleece Jacket': 'sauce-labs-fleece-jacket',
      'Sauce Labs Onesie': 'sauce-labs-onesie',
      'Test.allTheThings() T-Shirt (Red)': 'test.allthethings-t-shirt-red',
    };
    return productMap[productName] || '';
  }

  /**
   * Check if product is displayed by name
   * @param {string} productName - Name of the product
   * @returns {Promise<boolean>} True if product is visible
   */
  async isProductDisplayed(productName) {
    return await this.isVisible(`//div[contains(text(), "${productName}")]`);
  }

  /**
   * Get product price by name
   * @param {string} productName - Name of the product
   * @returns {Promise<string>} Product price
   */
  async getProductPrice(productName) {
    const priceSelector = `//div[contains(text(), "${productName}")]/ancestor::div[@data-test="inventory-item"]//div[@data-test="inventory-item-price"]`;
    return await this.getText(priceSelector);
  }

  /**
   * Add product to cart by name
   * @param {string} productName - Name of the product
   */
  async addProductToCart(productName) {
    const productId = this.getProductId(productName);
    const buttonSelector = `button[data-test="add-to-cart-${productId}"]`;
    await this.click(buttonSelector);
  }

  /**
   * Get shopping cart badge count
   * @returns {Promise<string>} Badge count text
   */
  async getCartBadgeCount() {
    if (await this.isVisible(this.selectors.cartBadge)) {
      return await this.getText(this.selectors.cartBadge);
    }
    return null;
  }

  /**
   * Click on shopping cart link
   */
  async goToCart() {
    await this.click(this.selectors.cartLink);
    await this.waitForNav();
  }
}

module.exports = InventoryPage;
