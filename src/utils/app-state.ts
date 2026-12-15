import type { Page } from '@playwright/test';

/** localStorage key the demo store uses to persist the cart as an array of product ids. */
const CART_STORAGE_KEY = 'cart-contents';

/**
 * Puts products straight into the cart without clicking through the UI.
 *
 * The demo store has no backend API, so its client-side storage *is* the state layer.
 * Seeding it directly is the equivalent of calling an API to arrange test data:
 * fast, deterministic, and it keeps the test focused on the behaviour under test.
 * The page must already be on the application's origin.
 */
export async function seedCart(page: Page, productIds: readonly number[]): Promise<void> {
  await page.evaluate(
    ([key, ids]) => {
      window.localStorage.setItem(key, JSON.stringify(ids));
    },
    [CART_STORAGE_KEY, productIds] as const,
  );
  await page.reload();
}

/** Reads the product ids currently persisted in the cart. */
export async function readCart(page: Page): Promise<number[]> {
  const raw = await page.evaluate((key) => window.localStorage.getItem(key), CART_STORAGE_KEY);
  return raw ? (JSON.parse(raw) as number[]) : [];
}
