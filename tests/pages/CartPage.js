const BasePage = require('./BasePage');

/**
 * Cart Page Object - Contains shopping cart operations
 */
class CartPage extends BasePage {
  // Selectors
  selectors = {
    cartItem: '[data-test="cart-item"]',
    cartItemQuantity: '[data-test="item-quantity"]',
    cartItemName: '[data-test="inventory-item-name"]',
    checkoutButton: '[data-test="checkout"]',
    continueShoppingButton: '[data-test="continue-shopping"]',
  };

  /**
   * Get quantity of item in cart
   * @returns {Promise<string>} Quantity value
   */
  async getItemQuantity() {
    try {
      // Try data-test selector first
      const quantityElements = await this.page.locator(this.selectors.cartItemQuantity);
      const count = await quantityElements.count();
      
      if (count > 0) {
        const text = await quantityElements.first().textContent();
        if (text && text.trim()) {
          return text.trim();
        }
      }
      
      // Fallback: look for quantity in cart item element itself
      const cartItems = await this.page.locator(this.selectors.cartItem);
      const cartItemCount = await cartItems.count();
      
      if (cartItemCount > 0) {
        // Try to find quantity text within cart item (.cart_quantity, .quantity, etc)
        const firstItem = cartItems.first();
        try {
          const quantityInItem = await firstItem.locator('.cart_quantity').textContent().catch(() => null);
          if (quantityInItem && quantityInItem.trim()) {
            return quantityInItem.trim();
          }
        } catch {
          // Continue to next fallback
        }
      }
      
      // Final fallback: use cart item count as quantity indicator
      return cartItemCount > 0 ? cartItemCount.toString() : null;
    } catch (error) {
      console.error('Error getting item quantity:', error);
      return null;
    }
  }

  /**
   * Click checkout button
   */
  async clickCheckout() {
    await this.click(this.selectors.checkoutButton);
    await this.waitForNav();
  }

  /**
   * Continue shopping
   */
  async continueShopping() {
    await this.click(this.selectors.continueShoppingButton);
    await this.waitForNav();
  }
}

module.exports = CartPage;
