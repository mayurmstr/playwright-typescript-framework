/** Parses a currency label such as `"$29.99"` or `"Item total: $39.98"` into a number. */
export function parsePrice(label: string): number {
  const match = /\$\s*(\d+(?:\.\d+)?)/.exec(label);
  if (!match?.[1]) {
    throw new Error(`No price found in "${label}"`);
  }
  return Number(match[1]);
}

/** Rounds to whole cents using integer arithmetic to avoid binary floating-point drift. */
export function roundToCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/** Sums prices in integer cents so `0.1 + 0.2`-style errors cannot creep into assertions. */
export function sumPrices(prices: readonly number[]): number {
  const cents = prices.reduce((total, price) => total + Math.round(price * 100), 0);
  return cents / 100;
}

export interface OrderTotals {
  itemTotal: number;
  tax: number;
  total: number;
}

/** Calculates the totals the checkout overview is expected to display. */
export function calculateOrderTotals(prices: readonly number[], taxRate: number): OrderTotals {
  const itemTotal = sumPrices(prices);
  const tax = roundToCents(itemTotal * taxRate);
  return { itemTotal, tax, total: roundToCents(itemTotal + tax) };
}
