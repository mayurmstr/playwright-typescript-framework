import { faker } from '@faker-js/faker';

/** Shipping details entered on the first checkout step. */
export interface CheckoutCustomer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/**
 * Builds a realistic, randomised checkout customer.
 * Pass `overrides` to pin only the fields a test cares about.
 *
 * @example
 *   createCheckoutCustomer();                    // fully random
 *   createCheckoutCustomer({ postalCode: '' });  // random, but with a missing postcode
 */
export function createCheckoutCustomer(
  overrides: Partial<CheckoutCustomer> = {},
): CheckoutCustomer {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    postalCode: faker.location.zipCode(),
    ...overrides,
  };
}
