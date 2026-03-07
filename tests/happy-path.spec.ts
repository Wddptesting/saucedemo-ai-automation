import { test, expect } from '@playwright/test';
import { LoginPage } from '../models/LoginPage';
import { InventoryPage } from '../models/InventoryPage';
import { CheckoutPage } from '../models/CheckoutPage';

test.describe('Happy Path - Complete Purchase Flow', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;
  let checkoutPage: CheckoutPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    checkoutPage = new CheckoutPage(page);
  });

  test('should complete full purchase flow from login to order success', async ({ page }) => {
    // Step 1: Login as standard_user
    await loginPage.navigate();
    await expect(page).toHaveURL('https://www.saucedemo.com');
    
    await loginPage.login('standard_user', 'secret_sauce');
    
    // Verify successful login
    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
    expect(await inventoryPage.isInventoryPageVisible()).toBeTruthy();

    // Step 2: Add 'Sauce Labs Backpack' to cart
    const initialCartCount = await inventoryPage.getCartCount();
    expect(initialCartCount).toBe(0);

    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    
    // Verify item was added to cart
    const updatedCartCount = await inventoryPage.getCartCount();
    expect(updatedCartCount).toBe(1);

    // Step 3: Navigate to cart and proceed to checkout
    await inventoryPage.goToCart();
    await expect(page).toHaveURL('https://www.saucedemo.com/cart.html');

    // Step 4: Proceed to checkout
    await checkoutPage.proceedToCheckout();
    await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-one.html');
    expect(await checkoutPage.isCheckoutPageVisible()).toBeTruthy();

    // Step 5: Fill in customer information
    await checkoutPage.fillInformation('John', 'Doe', '12345');
    await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-two.html');
    expect(await checkoutPage.isCheckoutOverviewVisible()).toBeTruthy();

    // Step 6: Complete the order
    await checkoutPage.finishOrder();
    await expect(page).toHaveURL('https://www.saucedemo.com/checkout-complete.html');
    expect(await checkoutPage.isCheckoutCompleteVisible()).toBeTruthy();

    // Step 7: Verify success message
    const successMessage = await checkoutPage.getSuccessMessage();
    expect(successMessage).toBe('Thank you for your order!');
  });

  test('should verify cart contains correct item during checkout', async ({ page }) => {
    // Login and add item to cart
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.goToCart();

    // Verify cart contains the correct item
    const cartItems = await checkoutPage.getCartItems();
    expect(cartItems).toContain('Sauce Labs Backpack');
    expect(cartItems.length).toBe(1);
  });

  test('should verify order total is displayed correctly', async ({ page }) => {
    // Login and add item to cart
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.goToCart();

    // Proceed to checkout overview
    await checkoutPage.proceedToCheckout();
    await checkoutPage.fillInformation('John', 'Doe', '12345');

    // Verify total price is displayed
    const totalPrice = await checkoutPage.getTotalPrice();
    expect(totalPrice).toContain('$');
    expect(totalPrice).toContain('Total: $');
  });
});