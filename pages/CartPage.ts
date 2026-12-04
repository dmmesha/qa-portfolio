import { type Locator, type Page, expect } from '@playwright/test';
import type { Product } from '../data/products';

export class CartPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/cart\.html/);
    await expect(this.title).toHaveText('Your Cart');
  }

  async expectProducts(products: Product[]) {
    await expect(this.itemNames).toHaveText(products.map((p) => p.name));
  }

  async remove(product: Product) {
    await this.page.getByTestId(`remove-${product.slug}`).click();
  }

  async checkout() {
    await this.checkoutButton.click();
  }
}
