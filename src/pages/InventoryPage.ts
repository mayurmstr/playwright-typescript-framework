import { expect, type Locator, type Page } from '@playwright/test';
import { HeaderComponent } from '../components/HeaderComponent';
import { parsePrice } from '../utils/money';
import { BasePage } from './BasePage';

/** Visible labels of the product sort dropdown. */
export type SortOption =
  'Name (A to Z)' | 'Name (Z to A)' | 'Price (low to high)' | 'Price (high to low)';

export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';

  readonly header: HeaderComponent;
  readonly inventoryList: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly sortDropdown: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.inventoryList = page.getByTestId('inventory-list');
    this.productCards = page.getByTestId('inventory-item');
    this.productNames = page.getByTestId('inventory-item-name');
    this.productPrices = page.getByTestId('inventory-item-price');
    this.sortDropdown = page.getByTestId('product-sort-container');
  }

  protected get readyLocator(): Locator {
    return this.inventoryList;
  }

  /** Card for a single product, located by its visible name. */
  productCard(name: string): Locator {
    return this.productCards.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }),
    });
  }

  async addToCart(...names: string[]): Promise<void> {
    for (const name of names) {
      await this.productCard(name).getByRole('button', { name: 'Add to cart' }).click();
    }
  }

  async removeFromCart(name: string): Promise<void> {
    await this.productCard(name).getByRole('button', { name: 'Remove' }).click();
  }

  async openProduct(name: string): Promise<void> {
    await this.productCard(name).getByTestId('inventory-item-name').click();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortDropdown.selectOption({ label: option });
  }

  async getProductNames(): Promise<string[]> {
    await expect(this.productNames.first()).toBeVisible();
    return this.productNames.allInnerTexts();
  }

  async getProductPrices(): Promise<number[]> {
    await expect(this.productPrices.first()).toBeVisible();
    const labels = await this.productPrices.allInnerTexts();
    return labels.map(parsePrice);
  }
}
