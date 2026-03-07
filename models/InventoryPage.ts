import { Page, Locator } from '@playwright/test';

export class InventoryPage {
  private page: Page;
  private cartBadge: Locator;
  private cartLink: Locator;
  private inventoryItems: Locator;

  constructor(page: Page) {
    this.page = page;
    // Using data-test attributes for reliable element identification
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
  }

  /**
   * Add an item to cart by its name
   * @param productName - The exact name of the product to add to cart
   */
  async addItemToCart(productName: string): Promise<void> {
    // Find the specific product by name and get its container
    const productContainer = this.page.locator(`[data-test="inventory-item"]:has-text("${productName}")`);
    
    // Verify the product exists
    await productContainer.waitFor({ state: 'visible' });
    
    // Find and click the "Add to cart" button for this specific product
    const addToCartButton = productContainer.locator('[data-test^="add-to-cart"]');
    await addToCartButton.click();
    
    // Verify the button changed to "Remove"
    await addToCartButton.waitFor({ state: 'visible' });
    await addToCartButton.textContent().then(text => {
      if (text !== 'Remove') {
        throw new Error(`Expected button text to be 'Remove', but got '${text}'`);
      }
    });
  }

  /**
   * Get the current number of items in the cart
   */
  async getCartCount(): Promise<number> {
    const cartText = await this.cartBadge.textContent();
    return cartText ? parseInt(cartText, 10) : 0;
  }

  /**
   * Navigate to the shopping cart page
   */
  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }

  /**
   * Verify that the inventory page is loaded
   */
  async isInventoryPageVisible(): Promise<boolean> {
    return await this.inventoryItems.first().isVisible();
  }

  /**
   * Get all available product names on the page
   */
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

  /**
   * Remove an item from cart by its name
   * @param productName - The exact name of the product to remove from cart
   */
  async removeItemFromCart(productName: string): Promise<void> {
    // Find the specific product by name and get its container
    const productContainer = this.page.locator(`[data-test="inventory-item"]:has-text("${productName}")`);
    
    // Verify the product exists
    await productContainer.waitFor({ state: 'visible' });
    
    // Find and click the "Remove" button for this specific product
    const removeButton = productContainer.locator('[data-test^="remove"]');
    await removeButton.click();
    
    // Verify the button changed to "Add to cart"
    await removeButton.waitFor({ state: 'visible' });
    await removeButton.textContent().then(text => {
      if (text !== 'Add to cart') {
        throw new Error(`Expected button text to be 'Add to cart', but got '${text}'`);
      }
    });
  }

  /**
   * Check if a specific product is available
   * @param productName - The name of the product to check
   */
  async isProductAvailable(productName: string): Promise<boolean> {
    const productContainer = this.page.locator(`[data-test="inventory-item"]:has-text("${productName}")`);
    return await productContainer.isVisible();
  }
}