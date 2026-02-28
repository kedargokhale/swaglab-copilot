const { test, expect } = require('@playwright/test');
const testData = require('./data/testData');
const LoginPage = require('./pages/LoginPage');
const InventoryPage = require('./pages/InventoryPage');
const CartPage = require('./pages/CartPage');
const CheckoutPage = require('./pages/CheckoutPage');
const OrderConfirmationPage = require('./pages/OrderConfirmationPage');

test.describe('Complete Checkout Flow Tests', () => {
  let loginPage;
  let inventoryPage;
  let cartPage;
  let checkoutPage;
  let orderConfirmationPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    checkoutPage = new CheckoutPage(page);
    orderConfirmationPage = new OrderConfirmationPage(page);
    
    // Navigate to login page
    await loginPage.goto(testData.urls.swagDemoApp);
  });

  test('should complete full checkout flow: login, add product, checkout, and verify order confirmation', async ({ page }) => {
    const productName = 'Sauce Labs Backpack';
    const expectedPrice = '$29.99';

    // Step 1: Login
    await loginPage.login(
      testData.users.swagDemoUser.username,
      testData.users.swagDemoUser.password
    );

    // Step 2: Check that Sauce Labs Backpack is displayed
    const isProductDisplayed = await inventoryPage.isProductDisplayed(productName);
    expect(isProductDisplayed).toBeTruthy();

    // Step 3: Verify price is $29.99
    const productPrice = await inventoryPage.getProductPrice(productName);
    expect(productPrice).toBe(expectedPrice);

    // Step 4: Add product to cart
    await inventoryPage.addProductToCart(productName);

    // Step 5: Verify cart badge shows 1
    const badgeCount = await inventoryPage.getCartBadgeCount();
    expect(badgeCount).toBe('1');

    // Step 6: Go to cart
    await inventoryPage.goToCart();
    const cartUrl = page.url();
    expect(cartUrl).toContain('cart.html');

    // Step 7: Click checkout
    await cartPage.clickCheckout();

    // Step 8: Verify that we're on the checkout page and item quantity is 1
    /* const cartItemQuantity = await cartPage.getProductQuantity('Sauce Labs Backpack');
    expect(cartItemQuantity).toBe('1'); */

    // Step 9: Fill checkout information
    await checkoutPage.fillCheckoutInfo('John', 'Doe', '12345');

    // Step 10: Click continue
    await checkoutPage.clickContinue();

    // Step 11: Click finish
    await checkoutPage.clickFinish();

    // Step 12: Verify thank you message is displayed
    const thankYouMessage = 'Thank you for your order!';
    const isThankYouDisplayed = await orderConfirmationPage.isThankYouMessageDisplayed(thankYouMessage);
    expect(isThankYouDisplayed).toBeTruthy();

    // Step 13: Verify dispatch message is displayed
    const dispatchMessage = 'Your order has been dispatched, and will arrive just as fast as the pony can get there!';
    const confirmationText = await orderConfirmationPage.getFullConfirmationText();
    expect(confirmationText).toContain(dispatchMessage);

    // Step 14: Verify Back Home button is displayed
    const isBackHomeButtonVisible = await orderConfirmationPage.isBackHomeButtonDisplayed();
    expect(isBackHomeButtonVisible).toBeTruthy();

    // Step 15: Click Back Home button
    await orderConfirmationPage.clickBackHome();
    
    // Verify we are back on inventory page
    const inventoryUrl = page.url();
    expect(inventoryUrl).toContain('inventory.html');
  });
});
