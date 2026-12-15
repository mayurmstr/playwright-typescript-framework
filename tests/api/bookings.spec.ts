import { test, expect } from '@fixtures';
import { config } from '@config';
import { BookingBuilder } from '@data/factories/booking.builder';

/**
 * Full, persisted CRUD lifecycle against Restful Booker, a stateful public API with
 * token authentication. Tests run serially because they share one booking.
 */
test.describe('Bookings API lifecycle', { tag: ['@api', '@regression'] }, () => {
  test.describe.configure({ mode: 'serial' });

  let bookingId: number;

  test('creates a booking', async ({ bookingApi }) => {
    const booking = new BookingBuilder().withStay(3).withDepositPaid(true).build();

    const created = await bookingApi.create(booking);

    expect(created.booking).toEqual(booking);
    bookingId = created.bookingid;
  });

  test('reads the booking back', async ({ bookingApi }) => {
    const booking = await bookingApi.get(bookingId);

    expect(booking.depositpaid).toBe(true);
    expect(booking.bookingdates.checkout > booking.bookingdates.checkin).toBe(true);
  });

  test('replaces the booking with PUT', async ({ bookingApi }) => {
    const replacement = new BookingBuilder()
      .withGuest('Ada', 'Lovelace')
      .withTotalPrice(420)
      .withAdditionalNeeds('Late checkout')
      .build();

    const updated = await bookingApi.update(bookingId, replacement);

    expect(updated).toEqual(replacement);
    expect(await bookingApi.get(bookingId)).toEqual(replacement);
  });

  test('finds the booking by guest name', async ({ bookingApi }) => {
    const matches = await bookingApi.listIds({ firstname: 'Ada', lastname: 'Lovelace' });

    expect(matches.map((m) => m.bookingid)).toContain(bookingId);
  });

  test('partially updates the booking with PATCH', async ({ bookingApi }) => {
    const before = await bookingApi.get(bookingId);

    const updated = await bookingApi.partialUpdate(bookingId, { totalprice: 999 });

    expect(updated).toEqual({ ...before, totalprice: 999 });
  });

  test('refuses to update without a valid token', async ({ playwright }) => {
    const anonymous = await playwright.request.newContext({ baseURL: config.api.bookingBaseUrl });
    const response = await anonymous.patch(`/booking/${bookingId}`, { data: { totalprice: 1 } });

    expect(response.status()).toBe(403);
    await anonymous.dispose();
  });

  test('refuses to delete without a valid token', async ({ bookingApi }) => {
    const response = await bookingApi.deleteRaw(bookingId, { authenticated: false });

    expect(response.status()).toBe(403);
  });

  test('deletes the booking', async ({ bookingApi }) => {
    const response = await bookingApi.deleteRaw(bookingId);
    expect(response.status()).toBe(201);

    const lookup = await bookingApi.getRaw(bookingId);
    expect(lookup.status()).toBe(404);
  });
});
