import { test, expect } from '@fixtures';
import { PRODUCTS } from '@data/products';
import { readCart, seedCart } from '@utils/app-state';

const { backpack, bikeLight, onesie } = PRODUCTS;

test.describe('Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test(
    'adding products updates the badge and the cart contents',
    { tag: ['@smoke', '@regression'] },
    async ({ inventoryPage, cartPage }) => {
      await inventoryPage.header.cartBadge.expectCount(0);

      await inventoryPage.addToCart(backpack.name, bikeLight.name);

      await inventoryPage.header.cartBadge.expectCount(2);
      await expect(
        inventoryPage.productCard(backpack.name).getByRole('button', { name: 'Remove' }),
      ).toBeVisible();

      await inventoryPage.header.openCart();
      await cartPage.expectLoaded();
      expect(await cartPage.getItemNames()).toEqual([backpack.name, bikeLight.name]);
      expect(await cartPage.getItemPrices()).toEqual([backpack.price, bikeLight.price]);
    },
  );

  test(
    'removing a product from the inventory page',
    { tag: '@regression' },
    async ({ inventoryPage }) => {
      await inventoryPage.addToCart(backpack.name, onesie.name);
      await inventoryPage.removeFromCart(backpack.name);

      await inventoryPage.header.cartBadge.expectCount(1);
      await expect(
        inventoryPage.productCard(backpack.name).getByRole('button', { name: 'Add to cart' }),
      ).toBeVisible();
    },
  );

  test(
    'removing a product from the cart page',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage }) => {
      await inventoryPage.addToCart(backpack.name, onesie.name);
      await cartPage.goto();

      await cartPage.remove(backpack.name);

      await expect(cartPage.items).toHaveCount(1);
      await expect(cartPage.item(onesie.name)).toBeVisible();
      await cartPage.header.cartBadge.expectCount(1);
    },
  );

  test(
    'cart persists across page reloads',
    { tag: '@regression' },
    async ({ page, inventoryPage }) => {
      await inventoryPage.addToCart(bikeLight.name);
      await page.reload();

      await inventoryPage.header.cartBadge.expectCount(1);
      expect(await readCart(page)).toEqual([bikeLight.id]);
    },
  );

  test(
    'state seeded outside the UI is rendered by the cart',
    { tag: '@regression' },
    async ({ page, cartPage }) => {
      // Arrange through the state layer instead of clicking, then verify through the UI.
      await seedCart(page, [onesie.id, backpack.id]);

      await cartPage.goto();

      await expect(cartPage.items).toHaveCount(2);
      expect(await cartPage.getItemNames()).toEqual([onesie.name, backpack.name]);
      await cartPage.header.cartBadge.expectCount(2);
    },
  );

  test('reset app state empties the cart', { tag: '@regression' }, async ({ inventoryPage }) => {
    await inventoryPage.addToCart(backpack.name, bikeLight.name, onesie.name);
    await inventoryPage.header.cartBadge.expectCount(3);

    await inventoryPage.header.menu.resetAppState();

    await inventoryPage.header.cartBadge.expectCount(0);
  });

  test(
    'continue shopping returns to the catalogue',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage }) => {
      await cartPage.goto();
      await cartPage.continueShoppingButton.click();
      await inventoryPage.expectLoaded();
    },
  );
});
