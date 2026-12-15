import type { Locator, Page } from '@playwright/test';
import { parsePrice, type OrderTotals } from '../utils/money';
import { BasePage } from './BasePage';

/** Checkout step two: order summary with item total, tax and grand total. */
export class CheckoutOverviewPage extends BasePage {
  protected readonly path = '/checkout-step-two.html';

  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
  }

  protected get readyLocator(): Locator {
    return this.finishButton;
  }

  async getItemPrices(): Promise<number[]> {
    return (await this.itemPrices.allInnerTexts()).map(parsePrice);
  }

  /** Reads the totals exactly as the UI renders them. */
  async getDisplayedTotals(): Promise<OrderTotals> {
    const [itemTotal, tax, total] = await Promise.all([
      this.subtotalLabel.innerText(),
      this.taxLabel.innerText(),
      this.totalLabel.innerText(),
    ]);
    return { itemTotal: parsePrice(itemTotal), tax: parsePrice(tax), total: parsePrice(total) };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
