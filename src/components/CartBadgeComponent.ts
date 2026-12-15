import { expect, type Page } from '@playwright/test';
import { BaseComponent } from './BaseComponent';

/** The item-count badge rendered on top of the shopping-cart icon. */
export class CartBadgeComponent extends BaseComponent {
  constructor(page: Page) {
    super(page, page.getByTestId('shopping-cart-badge'));
  }

  /** Asserts the badge shows `count`; a count of 0 means the badge is not rendered at all. */
  async expectCount(count: number): Promise<void> {
    if (count === 0) {
      await expect(this.root).toBeHidden();
    } else {
      await expect(this.root).toHaveText(String(count));
    }
  }
}
