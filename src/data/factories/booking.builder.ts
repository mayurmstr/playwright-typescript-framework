import { faker } from '@faker-js/faker';
import type { Booking } from '../../api/schemas/booking.schema';

/**
 * Fluent builder for hotel bookings. Starts from a valid random booking;
 * chain `with*` calls to shape the data a scenario needs, then call `build()`.
 *
 * @example
 *   new BookingBuilder().withGuest('Ada', 'Lovelace').withStay(3).build();
 */
export class BookingBuilder {
  private booking: Booking;

  constructor() {
    const checkin = faker.date.soon({ days: 30 });
    this.booking = {
      firstname: faker.person.firstName(),
      lastname: faker.person.lastName(),
      totalprice: faker.number.int({ min: 50, max: 2000 }),
      depositpaid: faker.datatype.boolean(),
      bookingdates: {
        checkin: toIsoDate(checkin),
        checkout: toIsoDate(addDays(checkin, faker.number.int({ min: 1, max: 14 }))),
      },
      additionalneeds: faker.helpers.arrayElement(['Breakfast', 'Late checkout', 'Parking']),
    };
  }

  withGuest(firstname: string, lastname: string): this {
    this.booking = { ...this.booking, firstname, lastname };
    return this;
  }

  withTotalPrice(totalprice: number): this {
    this.booking = { ...this.booking, totalprice };
    return this;
  }

  withDepositPaid(depositpaid: boolean): this {
    this.booking = { ...this.booking, depositpaid };
    return this;
  }

  /** Sets a stay of `nights` nights starting `startInDays` days from today. */
  withStay(nights: number, startInDays = 7): this {
    const checkin = addDays(new Date(), startInDays);
    this.booking = {
      ...this.booking,
      bookingdates: { checkin: toIsoDate(checkin), checkout: toIsoDate(addDays(checkin, nights)) },
    };
    return this;
  }

  withAdditionalNeeds(additionalneeds: string): this {
    this.booking = { ...this.booking, additionalneeds };
    return this;
  }

  build(): Booking {
    return structuredClone(this.booking);
  }
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
