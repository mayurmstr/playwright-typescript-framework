import { expect, type Locator, type Page } from '@playwright/test';
import { HeaderComponent } from '../components/HeaderComponent';
import { parsePrice } from '../utils/money';
import { BasePage } from './BasePage';

export class ProductDetailsPage extends BasePage {
  protected readonly path = '/inventory-item.html';

  readonly header: HeaderComponent;
  readonly name: Locator;
  readonly description: Locator;
  readonly price: Locator;
  readonly addToCartButton: Locator;
  readonly removeButton: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.name = page.getByTestId('inventory-item-name');
    this.description = page.getByTestId('inventory-item-desc');
    this.price = page.getByTestId('inventory-item-price');
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.removeButton = page.getByRole('button', { name: 'Remove' });
    this.backButton = page.getByRole('button', { name: 'Back to products' });
  }

  /** Only the details page has a "Back to products" button, so it proves the list is gone. */
  protected get readyLocator(): Locator {
    return this.backButton;
  }

  /** The details URL carries a query string, so navigate by product id. */
  async gotoProduct(id: number): Promise<void> {
    await this.page.goto(`${this.path}?id=${id}`);
    await this.expectLoaded();
  }

  override async expectLoaded(options: { timeout?: number } = {}): Promise<void> {
    await expect(this.page).toHaveURL(/\/inventory-item\.html\?id=\d+$/, options);
    await expect(this.readyLocator).toBeVisible(options);
  }

  async getPrice(): Promise<number> {
    return parsePrice(await this.price.innerText());
  }
}
