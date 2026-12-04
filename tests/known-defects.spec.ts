import { test, expect, allure } from '../fixtures/test';
import { USERS } from '../data/users';

/**
 * saucedemo ships special accounts with deliberate bugs. These tests document
 * defects found in exploratory testing as executable checks.
 *
 * `test.fail()` means "this is expected to fail while the bug exists".
 * The run stays green, and the moment the bug is fixed Playwright reports
 * the test as unexpectedly passing — a signal to retest and remove the mark.
 */
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Known defects', () => {
  test.beforeEach(async () => {
    await allure.feature('Known defects');
  });

  test('BUG: problem_user — sorting Z→A does not reorder products', async ({ loginPage, inventoryPage }) => {
    test.fail(true, 'Sorting has no effect for problem_user');
    test.info().annotations.push({ type: 'defect', description: 'Sorting ignored for problem_user' });
    await allure.tag('known-defect');

    await loginPage.open();
    await loginPage.login(USERS.problem);
    await inventoryPage.sortBy('za');

    const names = await inventoryPage.names();
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
  });

  test('BUG: problem_user — every product shows the same image', async ({ loginPage, inventoryPage, page }) => {
    test.fail(true, 'All inventory images point to one file for problem_user');
    test.info().annotations.push({ type: 'defect', description: 'Wrong product images for problem_user' });
    await allure.tag('known-defect');

    await loginPage.open();
    await loginPage.login(USERS.problem);
    await expect(inventoryPage.items.first()).toBeVisible();

    const sources = await page.locator('.inventory_item_img img').evaluateAll((imgs) =>
      imgs.map((img) => (img as HTMLImageElement).getAttribute('src')),
    );
    expect(new Set(sources).size, 'each product has its own image').toBe(sources.length);
  });
});
