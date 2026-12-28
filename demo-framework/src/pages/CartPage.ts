import { expect, type Locator, type Page } from '@playwright/test';

/** Page object for the shopping cart screen. */
export class CartPage {
  readonly itemNames: Locator;
  private readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.itemNames = page.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByTestId('checkout');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/cart\.html/);
  }

  async expectItemPresent(productName: string): Promise<void> {
    await expect(this.itemNames.filter({ hasText: productName })).toHaveCount(1);
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
