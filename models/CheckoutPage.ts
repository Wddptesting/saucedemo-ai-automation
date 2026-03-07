import { Page, Locator } from '@playwright/test';

export class CheckoutPage {
  private page: Page;
  private checkoutButton: Locator;
  private firstNameInput: Locator;
  private lastNameInput: Locator;
  private zipCodeInput: Locator;
  private continueButton: Locator;
  private finishButton: Locator;
  private successMessage: Locator;
  private cartItems: Locator;

  constructor(page: Page) {
    this.page = page;
    // Using data-test attributes for reliable element identification
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.zipCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.successMessage = page.locator('[data-test="complete-header"]');
    this.cartItems = page.locator('[data-test="inventory-item-name"]');
  }

  /**
   * Proceed to checkout from the cart page
   */
  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.waitFor({ state: 'visible' });
    await this.checkoutButton.click();
  }

  /**
   * Fill in customer information form
   * @param firstName - Customer's first name
   * @param lastName - Customer's last name
   * @param zip - Customer's postal code
   */
  async fillInformation(firstName: string, lastName: string, zip: string): Promise<void> {
    await this.firstNameInput.waitFor({ state: 'visible' });
    await this.firstNameInput.fill(firstName);
    
    await this.lastNameInput.waitFor({ state: 'visible' });
    await this.lastNameInput.fill(lastName);
    
    await this.zipCodeInput.waitFor({ state: 'visible' });
    await this.zipCodeInput.fill(zip);
    
    await this.continueButton.waitFor({ state: 'visible' });
    await this.continueButton.click();
  }

  /**
   * Complete the order by clicking finish button
   */
  async finishOrder(): Promise<void> {
    await this.finishButton.waitFor({ state: 'visible' });
    await this.finishButton.click();
  }

  /**
   * Get the success message after order completion
   */
  async getSuccessMessage(): Promise<string> {
    await this.successMessage.waitFor({ state: 'visible' });
    const message = await this.successMessage.textContent();
    return message || '';
  }

  /**
   * Verify that the checkout page is loaded
   */
  async isCheckoutPageVisible(): Promise<boolean> {
    return await this.firstNameInput.isVisible();
  }

  /**
   * Verify that the checkout overview page is loaded
   */
  async isCheckoutOverviewVisible(): Promise<boolean> {
    return await this.finishButton.isVisible();
  }

  /**
   * Verify that the checkout complete page is loaded
   */
  async isCheckoutCompleteVisible(): Promise<boolean> {
    return await this.successMessage.isVisible();
  }

  /**
   * Get all items in the current cart/checkout
   */
  async getCartItems(): Promise<string[]> {
    const itemNames: string[] = [];
    const items = await this.cartItems.all();
    
    for (const item of items) {
      const name = await item.textContent();
      if (name) {
        itemNames.push(name);
      }
    }
    
    return itemNames;
  }

  /**
   * Get the total price from checkout overview
   */
  async getTotalPrice(): Promise<string> {
    const totalPrice = this.page.locator('[data-test="total-label"]');
    await totalPrice.waitFor({ state: 'visible' });
    return await totalPrice.textContent() || '';
  }

  /**
   * Cancel the checkout process
   */
  async cancelCheckout(): Promise<void> {
    const cancelButton = this.page.locator('[data-test="cancel"]');
    await cancelButton.waitFor({ state: 'visible' });
    await cancelButton.click();
  }

  /**
   * Verify that required fields validation works
   */
  async validateRequiredFields(): Promise<{ firstName: boolean, lastName: boolean, zip: boolean }> {
    const firstNameError = this.page.locator('[data-test="error"]').locator('text=Error: First Name is required');
    const lastNameError = this.page.locator('[data-test="error"]').locator('text=Error: Last Name is required');
    const zipError = this.page.locator('[data-test="error"]').locator('text=Error: Postal Code is required');

    return {
      firstName: await firstNameError.isVisible(),
      lastName: await lastNameError.isVisible(),
      zip: await zipError.isVisible()
    };
  }
}