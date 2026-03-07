import { test, expect } from '@playwright/test';

test.describe('Visual Tests', () => {
  test('should match homepage screenshot', async ({ page }) => {
    // Navigate to the Sauce Demo homepage
    await page.goto('https://www.saucedemo.com');
    
    // Wait for the page to be fully loaded
    await expect(page.locator('[data-test="username"]')).toBeVisible();
    
    // Take a screenshot and compare it with the baseline
    await expect(page).toHaveScreenshot('homepage.png');
  });

  test('should match login page with error message screenshot', async ({ page }) => {
    // Navigate to the login page
    await page.goto('https://www.saucedemo.com');
    
    // Attempt to login with invalid credentials to trigger error message
    await page.locator('[data-test="username"]').fill('invalid_user');
    await page.locator('[data-test="password"]').fill('wrong_password');
    await page.locator('[data-test="login-button"]').click();
    
    // Wait for error message to appear
    await expect(page.locator('[data-test="error"]')).toBeVisible();
    
    // Take a screenshot showing the error state
    await expect(page).toHaveScreenshot('login-error.png');
  });

  test('should match inventory page screenshot', async ({ page }) => {
    // Navigate to the login page and login
    await page.goto('https://www.saucedemo.com');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    
    // Wait for inventory page to load
    await expect(page.locator('[data-test="inventory-item"]')).toBeVisible();
    
    // Take a screenshot of the inventory page
    await expect(page).toHaveScreenshot('inventory-page.png');
  });

  test('should match cart page screenshot', async ({ page }) => {
    // Navigate to login and add item to cart
    await page.goto('https://www.saucedemo.com');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    
    // Add an item to cart
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    
    // Navigate to cart
    await page.locator('[data-test="shopping-cart-link"]').click();
    
    // Wait for cart page to load
    await expect(page.locator('[data-test="cart-list"]')).toBeVisible();
    
    // Take a screenshot of the cart page
    await expect(page).toHaveScreenshot('cart-page.png');
  });

  test('should match checkout overview page screenshot', async ({ page }) => {
    // Navigate to login, add item, and proceed to checkout
    await page.goto('https://www.saucedemo.com');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    
    // Add an item to cart
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    
    // Navigate to cart and proceed to checkout
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.locator('[data-test="checkout"]').click();
    
    // Fill in customer information
    await page.locator('[data-test="firstName"]').fill('John');
    await page.locator('[data-test="lastName"]').fill('Doe');
    await page.locator('[data-test="postalCode"]').fill('12345');
    await page.locator('[data-test="continue"]').click();
    
    // Wait for checkout overview page to load
    await expect(page.locator('[data-test="inventory-item-name"]')).toBeVisible();
    
    // Take a screenshot of the checkout overview page
    await expect(page).toHaveScreenshot('checkout-overview.png');
  });

  test('should match checkout complete page screenshot', async ({ page }) => {
    // Navigate through complete checkout flow
    await page.goto('https://www.saucedemo.com');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    
    // Add an item to cart
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    
    // Navigate to cart and proceed to checkout
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.locator('[data-test="checkout"]').click();
    
    // Fill in customer information
    await page.locator('[data-test="firstName"]').fill('John');
    await page.locator('[data-test="lastName"]').fill('Doe');
    await page.locator('[data-test="postalCode"]').fill('12345');
    await page.locator('[data-test="continue"]').click();
    
    // Complete the order
    await page.locator('[data-test="finish"]').click();
    
    // Wait for checkout complete page to load
    await expect(page.locator('[data-test="complete-header"]')).toBeVisible();
    
    // Take a screenshot of the checkout complete page
    await expect(page).toHaveScreenshot('checkout-complete.png');
  });
});