import { test, expect } from '@fixtures';
import { ALL_PRODUCTS, PRODUCTS } from '@data/products';
import type { SortOption } from '@pages';

/** Sort options paired with the comparator that defines the expected order. */
const NAME_SORTS: readonly { option: SortOption; compare: (a: string, b: string) => number }[] = [
  { option: 'Name (A to Z)', compare: (a, b) => a.localeCompare(b) },
  { option: 'Name (Z to A)', compare: (a, b) => b.localeCompare(a) },
];

const PRICE_SORTS: readonly { option: SortOption; compare: (a: number, b: number) => number }[] = [
  { option: 'Price (low to high)', compare: (a, b) => a - b },
  { option: 'Price (high to low)', compare: (a, b) => b - a },
];

test.describe('Inventory', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test(
    'lists the full catalogue with names and prices',
    { tag: ['@smoke', '@regression'] },
    async ({ inventoryPage }) => {
      await expect(inventoryPage.productCards).toHaveCount(ALL_PRODUCTS.length);

      const names = await inventoryPage.getProductNames();
      expect(new Set(names)).toEqual(new Set(ALL_PRODUCTS.map((p) => p.name)));
    },
  );

  test('defaults to sorting by name A to Z', { tag: '@regression' }, async ({ inventoryPage }) => {
    const names = await inventoryPage.getProductNames();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  for (const { option, compare } of NAME_SORTS) {
    test(`sorts products by ${option}`, { tag: '@regression' }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);

      const names = await inventoryPage.getProductNames();
      expect(names).toEqual([...names].sort(compare));
    });
  }

  for (const { option, compare } of PRICE_SORTS) {
    test(`sorts products by ${option}`, { tag: '@regression' }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);

      const prices = await inventoryPage.getProductPrices();
      expect(prices).toEqual([...prices].sort(compare));
    });
  }

  test(
    'shows the same details on the product page as on its card',
    { tag: '@regression' },
    async ({ inventoryPage, productDetailsPage }) => {
      const { name, price } = PRODUCTS.fleeceJacket;

      await inventoryPage.openProduct(name);

      await productDetailsPage.expectLoaded();
      await expect(productDetailsPage.name).toHaveText(name);
      expect(await productDetailsPage.getPrice()).toBe(price);
      await expect(productDetailsPage.description).not.toBeEmpty();

      await productDetailsPage.backButton.click();
      await inventoryPage.expectLoaded();
    },
  );
});
