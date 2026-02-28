const { test, expect } = require('@playwright/test');
const testData = require('./data/testData');
const LoginPage = require('./pages/LoginPage');
const InventoryPage = require('./pages/InventoryPage');

test.describe('Checkout Flow Tests', () => {
  let loginPage;
  let inventoryPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    
    // Navigate to login page
    await loginPage.goto(testData.urls.swagDemoApp);
  });

  test('should complete checkout flow: login, add product to cart, verify badge, and go to cart', async ({ page }) => {
    const productName = 'Sauce Labs Backpack';
    const expectedPrice = '$29.99';

    // Step 1: Login
    await loginPage.login(
      testData.users.swagDemoUser.username,
      testData.users.swagDemoUser.password
    );

    // Step 2: Check that Sauce Labs Backpack is displayed on inventory page
    const isProductDisplayed = await inventoryPage.isProductDisplayed(productName);
    expect(isProductDisplayed).toBeTruthy();

    // Step 3: Verify its price is $29.99
    const productPrice = await inventoryPage.getProductPrice(productName);
    expect(productPrice).toBe(expectedPrice);

    // Step 4: Click add to cart
    await inventoryPage.addProductToCart(productName);

    // Step 5: Inspect shopping cart badge shows 1
    const badgeCount = await inventoryPage.getCartBadgeCount();
    expect(badgeCount).toBe('1');

    // Step 6: Go to the cart
    await inventoryPage.goToCart();
    
    // Verify we are on the cart page
    const cartPageUrl = page.url();
    expect(cartPageUrl).toContain('cart.html');
  });
});
