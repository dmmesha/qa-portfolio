import { test as setup, expect } from '../fixtures/test';
import { USERS } from '../data/users';

const AUTH_FILE = '.auth/standard_user.json';

// Runs once before the browser projects. Tests that need a signed-in
// standard_user reuse this session instead of logging in through the UI.
setup('sign in as standard_user', async ({ loginPage, page }) => {
  await loginPage.open();
  await loginPage.login(USERS.standard);
  await expect(page).toHaveURL(/inventory\.html/);
  await page.context().storageState({ path: AUTH_FILE });
});
