import { test as base, expect } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

type Auto = { allureMeta: void };

/**
 * Page objects as fixtures: a test asks for what it needs and gets a ready
 * instance bound to its own page. No `new XPage(page)` in test bodies.
 */
export const test = base.extend<Pages & Auto>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),

  // Runs for every test: common Allure labels, so the report groups and
  // filters cleanly without repeating this in each spec.
  allureMeta: [
    async ({}, use, testInfo) => {
      await allure.epic('Swag Labs web shop');
      await allure.owner('Dmytro Mesha');
      await allure.severity(testInfo.tags.includes('@smoke') ? 'critical' : 'normal');
      await use();
    },
    { auto: true },
  ],
});

export { expect, allure };
