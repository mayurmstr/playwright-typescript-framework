import { test as base } from '@playwright/test';
import { BookingApi } from '../api/BookingApi';
import { PostsApi } from '../api/PostsApi';
import { config } from '../config/env';

export interface ApiFixtures {
  /** JSONPlaceholder posts client. */
  postsApi: PostsApi;
  /** Restful Booker client, already authenticated for write operations. */
  bookingApi: BookingApi;
}

/**
 * Each API client gets its own `APIRequestContext` bound to the right base URL,
 * so API tests never launch a browser and never share cookies between tests.
 */
export const test = base.extend<ApiFixtures>({
  postsApi: async ({ playwright }, use) => {
    const request = await playwright.request.newContext({ baseURL: config.api.baseUrl });
    await use(new PostsApi(request));
    await request.dispose();
  },

  bookingApi: async ({ playwright }, use) => {
    const request = await playwright.request.newContext({ baseURL: config.api.bookingBaseUrl });
    const client = new BookingApi(request);
    const { username, password } = config.api.bookingCredentials;
    await client.authenticate(username, password);
    await use(client);
    await request.dispose();
  },
});
