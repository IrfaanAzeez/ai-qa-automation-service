import { test, expect } from '../../src/fixtures/base';
import { users } from '../../src/fixtures/test-data';

test.describe('Login', () => {
  test('valid credentials log the user in', async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.expectLoaded();
  });

  test('wrong password is rejected with a clear error', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(users.wrongPassword.username, users.wrongPassword.password);
    await loginPage.expectErrorContaining('Username and password do not match');
  });

  test('locked-out account is blocked with a clear error', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);
    await loginPage.expectErrorContaining('this user has been locked out');
  });

  test('logout returns the user to the login screen', async ({
    loggedInInventoryPage,
    loginPage,
  }) => {
    await loggedInInventoryPage.logout();
    await expect(loginPage.loginButton).toBeVisible();
  });
});
