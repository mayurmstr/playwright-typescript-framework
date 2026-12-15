import { test, expect } from '@fixtures';
import { createCheckoutCustomer } from '@data/factories/customer.factory';
import { PRODUCTS, TAX_RATE, type Product } from '@data/products';
import { calculateOrderTotals } from '@utils/money';

const { backpack, bikeLight, fleeceJacket, onesie } = PRODUCTS;

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test(
    'customer can buy several products end to end',
    { tag: ['@smoke', '@regression'] },
    async ({
      inventoryPage,
      cartPage,
      checkoutInformationPage,
      checkoutOverviewPage,
      checkoutCompletePage,
    }) => {
      const basket: readonly Product[] = [backpack, bikeLight];

      await test.step('add products to the cart', async () => {
        await inventoryPage.addToCart(...basket.map((p) => p.name));
        await inventoryPage.header.openCart();
        await cartPage.checkout();
      });

      await test.step('enter shipping information', async () => {
        await checkoutInformationPage.expectLoaded();
        await checkoutInformationPage.submit(createCheckoutCustomer());
      });

      await test.step('review the order', async () => {
        await checkoutOverviewPage.expectLoaded();
        await expect(checkoutOverviewPage.itemNames).toHaveText(basket.map((p) => p.name));
      });

      await test.step('place the order', async () => {
        await checkoutOverviewPage.finish();
        await checkoutCompletePage.expectLoaded();
        await expect(checkoutCompletePage.confirmationText).toContainText('dispatched');
        await checkoutCompletePage.header.cartBadge.expectCount(0);
      });
    },
  );

  // Parameterised over baskets so rounding is exercised with different subtotals.
  const BASKETS: readonly { label: string; items: readonly Product[] }[] = [
    { label: 'a single item', items: [onesie] },
    { label: 'two items', items: [backpack, bikeLight] },
    { label: 'every high-value item', items: [backpack, fleeceJacket, bikeLight, onesie] },
  ];

  for (const { label, items } of BASKETS) {
    test(
      `calculates item total, 8% tax and grand total for ${label}`,
      { tag: '@regression' },
      async ({ page, inventoryPage, checkoutInformationPage, checkoutOverviewPage }) => {
        await inventoryPage.addToCart(...items.map((p) => p.name));
        await page.goto('/checkout-step-one.html');
        await checkoutInformationPage.submit(createCheckoutCustomer());
        await checkoutOverviewPage.expectLoaded();

        const expected = calculateOrderTotals(
          items.map((p) => p.price),
          TAX_RATE,
        );

        // Line items must match the catalogue, and the summary must match our own maths.
        expect(await checkoutOverviewPage.getItemPrices()).toEqual(items.map((p) => p.price));
        expect(await checkoutOverviewPage.getDisplayedTotals()).toEqual(expected);
      },
    );
  }

  const MISSING_FIELDS = [
    { field: 'firstName', error: 'Error: First Name is required' },
    { field: 'lastName', error: 'Error: Last Name is required' },
    { field: 'postalCode', error: 'Error: Postal Code is required' },
  ] as const;

  for (const { field, error } of MISSING_FIELDS) {
    test(
      `requires ${field} on the information step`,
      { tag: '@regression' },
      async ({ checkoutInformationPage }) => {
        await checkoutInformationPage.goto();

        await checkoutInformationPage.submit(createCheckoutCustomer({ [field]: '' }));

        await checkoutInformationPage.expectError(error);
        await checkoutInformationPage.expectLoaded();
      },
    );
  }

  test(
    'cancelling on the overview returns to the catalogue and keeps the cart',
    {
      tag: '@regression',
    },
    async ({ inventoryPage, checkoutInformationPage, checkoutOverviewPage }) => {
      await inventoryPage.addToCart(onesie.name);
      await checkoutInformationPage.goto();
      await checkoutInformationPage.submit(createCheckoutCustomer());

      await checkoutOverviewPage.cancelButton.click();

      await inventoryPage.expectLoaded();
      await inventoryPage.header.cartBadge.expectCount(1);
    },
  );
});
