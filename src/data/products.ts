/** Static catalogue of the demo store. Used as the oracle for sorting and price assertions. */
export interface Product {
  /** Numeric id used by the app in URLs and in the persisted cart. */
  readonly id: number;
  readonly name: string;
  readonly price: number;
}

export const PRODUCTS = {
  backpack: { id: 4, name: 'Sauce Labs Backpack', price: 29.99 },
  bikeLight: { id: 0, name: 'Sauce Labs Bike Light', price: 9.99 },
  boltTShirt: { id: 1, name: 'Sauce Labs Bolt T-Shirt', price: 15.99 },
  fleeceJacket: { id: 5, name: 'Sauce Labs Fleece Jacket', price: 49.99 },
  onesie: { id: 2, name: 'Sauce Labs Onesie', price: 7.99 },
  redTShirt: { id: 3, name: 'Test.allTheThings() T-Shirt (Red)', price: 15.99 },
} as const satisfies Record<string, Product>;

export type ProductKey = keyof typeof PRODUCTS;

export const ALL_PRODUCTS: readonly Product[] = Object.values(PRODUCTS);

/** Sales-tax rate the demo store applies at checkout. */
export const TAX_RATE = 0.08;
