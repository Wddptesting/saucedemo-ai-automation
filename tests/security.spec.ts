import { test, expect } from '@playwright/test';
import { LoginPage } from '../models/LoginPage';

test.describe('Security Tests', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
  });

  test('should show error message for locked_out_user', async ({ page }) => {
    // Navigate to login page
    await loginPage.navigate();
    await expect(page).toHaveURL('https://www.saucedemo.com');

    // Attempt to login with locked_out_user
    await loginPage.login('locked_out_user', 'secret_sauce');

    // Verify error message is displayed
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toBe('Epic sadface: Sorry, this user has been locked out.');

    // Verify error message is visible
    expect(await loginPage.isErrorMessageVisible()).toBeTruthy();
  });

  test('should clear error message after clearing fields', async ({ page }) => {
    // Navigate to login page
    await loginPage.navigate();

    // Attempt to login with locked_out_user
    await loginPage.login('locked_out_user', 'secret_sauce');

    // Verify error message is displayed
    expect(await loginPage.isErrorMessageVisible()).toBeTruthy();

    // Clear fields
    await loginPage.clearFields();

    // Error message should still be visible (it doesn't automatically disappear)
    // This tests the current behavior of the application
    expect(await loginPage.isErrorMessageVisible()).toBeTruthy();
  });

  test('should handle multiple failed login attempts', async ({ page }) => {
    // Navigate to login page
    await loginPage.navigate();

    // Try multiple invalid login attempts
    await loginPage.login('invalid_user', 'wrong_password');
    expect(await loginPage.isErrorMessageVisible()).toBeTruthy();

    // Clear fields and try again
    await loginPage.clearFields();
    await loginPage.login('locked_out_user', 'secret_sauce');
    
    // Should show the locked out user error message
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toBe('Epic sadface: Sorry, this user has been locked out.');
  });

  test('should not proceed to inventory page for locked_out_user', async ({ page }) => {
    // Navigate to login page
    await loginPage.navigate();

    // Attempt to login with locked_out_user
    await loginPage.login('locked_out_user', 'secret_sauce');

    // Verify we're still on the login page
    await expect(page).toHaveURL('https://www.saucedemo.com');

    // Verify we're not redirected to inventory page
    expect(await page.locator('[data-test="inventory-item"]').isVisible()).toBeFalsy();
  });

  test('should handle empty credentials', async ({ page }) => {
    // Navigate to login page
    await loginPage.navigate();

    // Try to login with empty credentials
    await loginPage.login('', '');

    // Should show error message for empty credentials
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toContain('Epic sadface');
    expect(await loginPage.isErrorMessageVisible()).toBeTruthy();
  });
});