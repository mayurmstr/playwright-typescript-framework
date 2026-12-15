import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from './BaseComponent';
import { CartBadgeComponent } from './CartBadgeComponent';
import { SideMenuComponent } from './SideMenuComponent';

/** The application header shared by every authenticated page. */
export class HeaderComponent extends BaseComponent {
  readonly title: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: CartBadgeComponent;
  readonly menu: SideMenuComponent;

  constructor(page: Page) {
    super(page, page.getByTestId('header-container'));
    this.title = page.getByTestId('title');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = new CartBadgeComponent(page);
    this.menu = new SideMenuComponent(page);
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
