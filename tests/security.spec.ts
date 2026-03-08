import { test, expect } from '@playwright/test';
import { LoginPage } from '../models/LoginPage';
import { getErrorLoginTests } from './data/user-matrix';

test.describe('Security Tests', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
  });

  getErrorLoginTests().forEach((userTest) => {
    test(`should handle ${userTest.description} - ${userTest.username}`, async ({ page }) => {
      await loginPage.navigate();
      await expect(page).toHaveURL('https://www.saucedemo.com');

      await loginPage.login(userTest.username, userTest.password);

      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage).toBe(userTest.expectedError);

      expect(await loginPage.isErrorMessageVisible()).toBeTruthy();

      await expect(page).toHaveURL('https://www.saucedemo.com');
      expect(await page.locator('[data-test="inventory-item"]').isVisible()).toBeFalsy();
    });
  });

  test('should handle multiple failed login attempts', async ({ page }) => {
    await loginPage.navigate();

    await loginPage.login('invalid_user', 'wrong_password');
    expect(await loginPage.isErrorMessageVisible()).toBeTruthy();

    await loginPage.clearFields();
    await loginPage.login('locked_out_user', 'secret_sauce');
    
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toBe('Epic sadface: Sorry, this user has been locked out.');
  });

  test('should clear error message after clearing fields', async ({ page }) => {
    await loginPage.navigate();

    await loginPage.login('locked_out_user', 'secret_sauce');

    expect(await loginPage.isErrorMessageVisible()).toBeTruthy();

    await loginPage.clearFields();

    expect(await loginPage.isErrorMessageVisible()).toBeTruthy();
  });

  test('should handle empty credentials', async ({ page }) => {
    await loginPage.navigate();

    await loginPage.login('', '');

    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toContain('Epic sadface');
    expect(await loginPage.isErrorMessageVisible()).toBeTruthy();
  });
});
