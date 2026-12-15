import { test, expect } from '@fixtures';
import { PRODUCTS } from '@data/products';

/**
 * Network interception examples. The demo store ships its catalogue inside its
 * JavaScript bundle and loads product photos as static assets, so those are the
 * responses we stub and rewrite here.
 */
test.describe('Network mocking', () => {
  test(
    'catalogue stays usable when every product image fails to load',
    {
      tag: '@regression',
    },
    async ({ page, inventoryPage }) => {
      const blocked: string[] = [];
      await page.route(/\.(png|jpe?g|webp|svg)(\?.*)?$/, async (route) => {
        blocked.push(route.request().url());
        await route.abort('failed');
      });

      await inventoryPage.goto();

      expect(blocked.length).toBeGreaterThan(0);
      await expect(inventoryPage.productCards).toHaveCount(6);
      await inventoryPage.addToCart(PRODUCTS.backpack.name);
      await inventoryPage.header.cartBadge.expectCount(1);
    },
  );

  test(
    'a rewritten server response is reflected in the UI',
    { tag: '@regression' },
    async ({ page, inventoryPage }) => {
      const original = PRODUCTS.backpack.name;
      const mocked = 'Mocked Expedition Backpack';

      // Fetch the real bundle, then alter the payload before the browser sees it.
      await page.route(/\/assets\/index-[^/]+\.js$/, async (route) => {
        const response = await route.fetch();
        const body = (await response.text()).replaceAll(original, mocked);
        await route.fulfill({ response, body });
      });

      await inventoryPage.goto();

      await expect(inventoryPage.productCard(mocked)).toBeVisible();
      await expect(inventoryPage.productNames.getByText(original, { exact: true })).toHaveCount(0);
    },
  );
});
