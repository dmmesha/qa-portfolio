import { test, expect, allure } from '../fixtures/test';
import { PRODUCTS } from '../data/products';
import type { SortOption } from '../pages/InventoryPage';

test.describe('Inventory', () => {
  test.beforeEach(async () => {
    await allure.feature('Inventory');
  });

  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.open();
  });

  test('shows the full catalogue with names and prices @smoke', async ({ inventoryPage }) => {
    const catalogue = Object.values(PRODUCTS);
    await expect(inventoryPage.items).toHaveCount(catalogue.length);

    const names = await inventoryPage.names();
    const prices = await inventoryPage.prices();
    for (const product of catalogue) {
      const i = names.indexOf(product.name);
      expect(i, `${product.name} is listed`).toBeGreaterThanOrEqual(0);
      expect(prices[i], `${product.name} price`).toBe(product.price);
    }
  });

  // Each sort option is checked against the data the page itself shows,
  // not against a hard-coded order, so the test survives catalogue changes.
  const sorts: { option: SortOption; by: 'name' | 'price'; dir: 1 | -1 }[] = [
    { option: 'az', by: 'name', dir: 1 },
    { option: 'za', by: 'name', dir: -1 },
    { option: 'lohi', by: 'price', dir: 1 },
    { option: 'hilo', by: 'price', dir: -1 },
  ];

  for (const { option, by, dir } of sorts) {
    test(`sorting: ${option}`, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);

      if (by === 'name') {
        const names = await inventoryPage.names();
        const expected = [...names].sort((a, b) => dir * a.localeCompare(b));
        expect(names).toEqual(expected);
      } else {
        const prices = await inventoryPage.prices();
        const expected = [...prices].sort((a, b) => dir * (a - b));
        expect(prices).toEqual(expected);
      }
    });
  }

  test('add and remove from the inventory updates the cart badge', async ({ inventoryPage }) => {
    await inventoryPage.expectCartCount(0);

    await inventoryPage.add(PRODUCTS.backpack, PRODUCTS.bikeLight);
    await inventoryPage.expectCartCount(2);

    await inventoryPage.remove(PRODUCTS.backpack);
    await inventoryPage.expectCartCount(1);
  });

  test('cart contents survive a page reload', async ({ inventoryPage, page }) => {
    await inventoryPage.add(PRODUCTS.onesie);
    await page.reload();
    await inventoryPage.expectCartCount(1);
    await expect(inventoryPage.removeButton(PRODUCTS.onesie)).toBeVisible();
  });
});
