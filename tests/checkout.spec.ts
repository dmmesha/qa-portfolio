import { test, expect, allure } from '../fixtures/test';
import { PRODUCTS, TAX_RATE } from '../data/products';
import { buildCustomer } from '../data/customer';

const round2 = (n: number) => Math.round(n * 100) / 100;

test.describe('Checkout', () => {
  test.beforeEach(async () => {
    await allure.feature('Checkout');
  });

  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.open();
  });

  test('end-to-end purchase with correct totals @smoke', async ({ inventoryPage, cartPage, checkoutPage }) => {
    const basket = [PRODUCTS.backpack, PRODUCTS.boltTShirt, PRODUCTS.onesie];

    await inventoryPage.add(...basket);
    await inventoryPage.openCart();
    await cartPage.expectLoaded();
    await cartPage.expectProducts(basket);

    await cartPage.checkout();
    await checkoutPage.fillInformation(buildCustomer());

    // The overview must list the same items and do the maths right:
    // subtotal = sum of prices, tax = 8% of subtotal, total = subtotal + tax.
    await expect(checkoutPage.itemNames).toHaveText(basket.map((p) => p.name));
    const { subtotal, tax, total } = await checkoutPage.summary();
    const expectedSubtotal = round2(basket.reduce((sum, p) => sum + p.price, 0));

    expect(subtotal).toBe(expectedSubtotal);
    expect(tax).toBe(round2(expectedSubtotal * TAX_RATE));
    expect(total).toBe(round2(subtotal + tax));

    await checkoutPage.finish();
    await inventoryPage.expectCartCount(0);
  });

  test('removing an item in the cart is reflected in the checkout total', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.add(PRODUCTS.fleeceJacket, PRODUCTS.bikeLight);
    await inventoryPage.openCart();
    await cartPage.remove(PRODUCTS.fleeceJacket);
    await cartPage.expectProducts([PRODUCTS.bikeLight]);

    await cartPage.checkout();
    await checkoutPage.fillInformation(buildCustomer());
    const { subtotal } = await checkoutPage.summary();
    expect(subtotal).toBe(PRODUCTS.bikeLight.price);
  });

  // Each required field on "Your Information" blocks the next step on its own
  const required = [
    { field: 'first name', customer: buildCustomer({ firstName: '' }), error: 'First Name is required' },
    { field: 'last name', customer: buildCustomer({ lastName: '' }), error: 'Last Name is required' },
    { field: 'postal code', customer: buildCustomer({ postalCode: '' }), error: 'Postal Code is required' },
  ];

  for (const { field, customer, error } of required) {
    test(`validation: missing ${field}`, async ({ inventoryPage, cartPage, checkoutPage, page }) => {
      await inventoryPage.add(PRODUCTS.backpack);
      await inventoryPage.openCart();
      await cartPage.checkout();
      await checkoutPage.fillInformation(customer);

      await expect(checkoutPage.error).toContainText(error);
      await expect(page).toHaveURL(/checkout-step-one\.html/);
    });
  }
});
