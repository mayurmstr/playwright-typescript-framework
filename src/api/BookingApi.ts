import type { APIResponse } from '@playwright/test';
import { ApiClient } from './ApiClient';
import {
  AuthTokenSchema,
  BookingIdListSchema,
  BookingSchema,
  CreatedBookingSchema,
  type Booking,
  type CreatedBooking,
} from './schemas/booking.schema';

/**
 * Client for the Restful Booker `/booking` resource, a stateful API whose
 * write operations require a token obtained from `/auth`.
 */
export class BookingApi extends ApiClient {
  private token: string | undefined;

  /** Exchanges credentials for a token and keeps it for subsequent write calls. */
  async authenticate(username: string, password: string): Promise<void> {
    const { token } = await this.send('POST', '/auth', AuthTokenSchema, {
      data: { username, password },
    });
    this.token = token;
  }

  listIds(
    filter: { firstname?: string; lastname?: string } = {},
  ): Promise<{ bookingid: number }[]> {
    return this.send('GET', '/booking', BookingIdListSchema, { params: filter });
  }

  get(id: number): Promise<Booking> {
    return this.send('GET', `/booking/${id}`, BookingSchema, { headers: this.jsonHeaders() });
  }

  getRaw(id: number): Promise<APIResponse> {
    return this.raw('GET', `/booking/${id}`, { headers: this.jsonHeaders() });
  }

  create(booking: Booking): Promise<CreatedBooking> {
    return this.send('POST', '/booking', CreatedBookingSchema, {
      data: booking,
      headers: this.jsonHeaders(),
    });
  }

  update(id: number, booking: Booking): Promise<Booking> {
    return this.send('PUT', `/booking/${id}`, BookingSchema, {
      data: booking,
      headers: this.authHeaders(),
    });
  }

  partialUpdate(id: number, changes: Partial<Booking>): Promise<Booking> {
    return this.send('PATCH', `/booking/${id}`, BookingSchema, {
      data: changes,
      headers: this.authHeaders(),
    });
  }

  /** Deletes a booking; Restful Booker answers 201 Created on success. */
  deleteRaw(id: number, { authenticated = true } = {}): Promise<APIResponse> {
    return this.raw('DELETE', `/booking/${id}`, {
      headers: authenticated ? this.authHeaders() : this.jsonHeaders(),
    });
  }

  private jsonHeaders(): Record<string, string> {
    return { Accept: 'application/json', 'Content-Type': 'application/json' };
  }

  private authHeaders(): Record<string, string> {
    if (!this.token) {
      throw new Error('BookingApi.authenticate() must be called before write operations');
    }
    return { ...this.jsonHeaders(), Cookie: `token=${this.token}` };
  }
}
