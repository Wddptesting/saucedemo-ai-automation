import { Page, Locator, expect } from '@playwright/test';

export class InventoryPage {
  private page: Page;
  private cartBadge: Locator;
  private cartLink: Locator;
  private inventoryItems: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
  }

  async addItemToCart(productName: string): Promise<void> {
    const productContainer = this.page.locator(`[data-test="inventory-item"]:has-text("${productName}")`);
    await productContainer.waitFor({ state: 'visible', timeout: 10000 });
    
    const addButton = productContainer.locator('[data-test^="add-to-cart"]');
    await addButton.waitFor({ state: 'visible', timeout: 10000 });
    await addButton.click();
    
    // Wait for the state change - the remove button should become visible
    await expect(productContainer.locator('button[data-test^="remove"]')).toBeVisible({ timeout: 5000 });
  }

  async getCartCount(): Promise<number> {
    try {
      await this.cartBadge.waitFor({ state: 'attached', timeout: 10000 });
      const cartText = await this.cartBadge.textContent();
      return cartText ? parseInt(cartText, 10) : 0;
    } catch (error) {
      // If cart badge is not visible, return 0
      return 0;
    }
  }

  async goToCart(): Promise<void> {
    await this.cartLink.click();
    await this.page.waitForURL('**/cart.html');
  }

  async isInventoryPageVisible(): Promise<boolean> {
    return await this.inventoryItems.first().isVisible();
  }

  async getAllProductNames(): Promise<string[]> {
    const productNames: string[] = [];
    const items = await this.inventoryItems.all();
    
    for (const item of items) {
      const name = await item.locator('[data-test="inventory-item-name"]').textContent();
      if (name) {
        productNames.push(name);
      }
    }
    
    return productNames;
  }

  async removeItemFromCart(productName: string): Promise<void> {
    const productContainer = this.page.locator(`[data-test="inventory-item"]:has-text("${productName}")`);
    await productContainer.waitFor({ state: 'visible' });
    
    const removeButton = productContainer.locator('[data-test^="remove"]');
    await removeButton.click();
    
    await removeButton.waitFor({ state: 'visible' });
    await removeButton.textContent().then(text => {
      if (text !== 'Add to cart') {
        throw new Error(`Expected button text to be 'Add to cart', but got '${text}'`);
      }
    });
  }

  async isProductAvailable(productName: string): Promise<boolean> {
    const productContainer = this.page.locator(`[data-test="inventory-item"]:has-text("${productName}")`);
    return await productContainer.isVisible();
  }
}