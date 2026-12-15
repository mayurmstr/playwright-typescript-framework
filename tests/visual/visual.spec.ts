import { test, expect } from '@fixtures';

/**
 * Pixel comparison against committed baselines. Runs only in the `visual` project
 * (Chromium, fixed viewport) so there is a single set of baselines per OS.
 * Regenerate with `npm run test:visual:update` (see docs/writing-tests.md).
 */
test.describe('Visual regression', { tag: '@visual' }, () => {
  test.describe('logged out', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('login page', async ({ page, loginPage }) => {
      await loginPage.goto();
      await expect(page).toHaveScreenshot('login-page.png', { fullPage: true });
    });

    test('login error state', async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.login('locked_out_user', 'secret_sauce');
      await expect(loginPage.errorMessage).toBeVisible();
      await expect(page.getByTestId('login-container')).toHaveScreenshot('login-error.png');
    });
  });

  test('inventory page', async ({ page, inventoryPage }) => {
    await inventoryPage.goto();
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('inventory-page.png', {
      fullPage: true,
      // The footer contains the current year; mask it so the baseline survives New Year.
      mask: [page.getByTestId('footer-copy')],
    });
  });

  test('cart with items', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack', 'Sauce Labs Onesie');
    await cartPage.goto();

    await expect(cartPage.cartList).toHaveScreenshot('cart-list.png');
  });
});
