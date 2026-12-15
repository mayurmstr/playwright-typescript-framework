import { test, expect } from '@fixtures';
import { config } from '@config';
import { ACCEPTED_USERS, REJECTED_LOGINS } from '@data/users';

// Login specs must start without a session, whichever project runs them.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    'standard user can sign in and reach the product catalogue',
    { tag: ['@smoke', '@regression'] },
    async ({ loginPage, inventoryPage }) => {
      const { username, password } = config.users.standard;

      await loginPage.login(username, password);

      await inventoryPage.expectLoaded();
      await expect(inventoryPage.header.title).toHaveText('Products');
      await expect(inventoryPage.productCards).toHaveCount(6);
    },
  );

  test(
    'locked-out user is refused with a clear message',
    { tag: ['@smoke', '@regression'] },
    async ({ page, loginPage }) => {
      const { username, password } = config.users.lockedOut;

      await loginPage.login(username, password);

      await loginPage.expectError('Epic sadface: Sorry, this user has been locked out.');
      await expect(page).toHaveURL(/\/$/);
    },
  );

  for (const user of ACCEPTED_USERS) {
    test(
      `accepts ${user.description} (${user.username})`,
      { tag: '@regression' },
      async ({ loginPage, inventoryPage }) => {
        await loginPage.login(user.username, user.password);
        // performance_glitch_user deliberately delays the post-login navigation.
        await inventoryPage.expectLoaded({ timeout: 15_000 });
      },
    );
  }

  for (const attempt of REJECTED_LOGINS) {
    test(`rejects ${attempt.description}`, { tag: '@regression' }, async ({ loginPage }) => {
      await loginPage.login(attempt.username, attempt.password);

      await loginPage.expectError(attempt.expectedError);
      await expect(loginPage.usernameInput).toHaveClass(/input_error/);
    });
  }

  test(
    'protected pages redirect anonymous visitors to the login page',
    { tag: '@regression' },
    async ({ page, loginPage }) => {
      await page.goto('/inventory.html');

      await loginPage.expectError(
        "Epic sadface: You can only access '/inventory.html' when you are logged in.",
      );
    },
  );
});
