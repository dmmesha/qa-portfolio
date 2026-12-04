import { test, expect, allure } from '../fixtures/test';
import { USERS } from '../data/users';

// Login tests start from a clean, signed-out browser.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.beforeEach(async () => {
    await allure.feature('Login');
  });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('standard user signs in and lands on Products @smoke', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(USERS.standard);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('locked out user sees a clear error', async ({ loginPage, page }) => {
    await loginPage.login(USERS.lockedOut);
    await loginPage.expectError('Sorry, this user has been locked out.');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('wrong password is rejected', async ({ loginPage }) => {
    await loginPage.login(USERS.standard, 'wrong_password');
    await loginPage.expectError('Username and password do not match any user in this service');
  });

  // Required-field validation: same flow, different inputs → one parametrized test
  const missingFields = [
    { name: 'empty username', username: '', password: 'secret_sauce', error: 'Username is required' },
    { name: 'empty password', username: USERS.standard, password: '', error: 'Password is required' },
  ];
  for (const { name, username, password, error } of missingFields) {
    test(`validation: ${name}`, async ({ loginPage }) => {
      await loginPage.login(username, password);
      await loginPage.expectError(error);
    });
  }

  test('inventory is not reachable without a session', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await loginPage.expectError("You can only access '/inventory.html' when you are logged in.");
  });

  test('logout returns to the login page and ends the session', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(USERS.standard);
    await inventoryPage.logout();
    await expect(loginPage.loginButton).toBeVisible();

    // Back navigation must not restore the protected page
    await page.goto('/inventory.html');
    await expect(loginPage.error).toBeVisible();
  });
});
