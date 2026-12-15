import { test, expect } from '@fixtures';

test.describe('Navigation', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('side menu opens and closes', { tag: '@regression' }, async ({ inventoryPage }) => {
    const { menu } = inventoryPage.header;

    await menu.open();
    await expect(menu.allItemsLink).toBeVisible();
    await expect(menu.aboutLink).toBeVisible();

    await menu.close();
  });

  test(
    'logout ends the session and protects inner pages',
    { tag: '@regression' },
    async ({ page, inventoryPage, loginPage }) => {
      await inventoryPage.header.menu.logout();
      await loginPage.expectLoaded();

      await page.goto('/inventory.html');
      await expect(loginPage.errorMessage).toContainText('when you are logged in');
    },
  );

  test(
    'about link points to the vendor site',
    { tag: '@regression' },
    async ({ inventoryPage }) => {
      await inventoryPage.header.menu.open();
      await expect(inventoryPage.header.menu.aboutLink).toHaveAttribute('href', /saucelabs\.com/);
    },
  );
});
