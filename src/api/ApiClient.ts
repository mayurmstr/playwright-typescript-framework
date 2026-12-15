import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { z } from 'zod';

type RequestOptions = NonNullable<Parameters<APIRequestContext['fetch']>[1]>;

/** Raised when a response does not match its expected status or schema. */
export class ApiContractError extends Error {
  constructor(
    message: string,
    readonly response: { status: number; url: string; body: string },
  ) {
    super(`${message}\n${response.url} -> ${response.status}\n${response.body.slice(0, 500)}`);
    this.name = 'ApiContractError';
  }
}

/**
 * Thin, typed wrapper around Playwright's `APIRequestContext`.
 *
 * Domain clients extend it and call `send()` with a zod schema; the response body is
 * validated at runtime and returned with the schema's static type, so a contract change
 * fails loudly at the boundary instead of deep inside an assertion.
 */
export abstract class ApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  /** Sends a request and returns the raw response without validation. */
  protected raw(method: string, url: string, options: RequestOptions = {}): Promise<APIResponse> {
    return this.request.fetch(url, { ...options, method });
  }

  /** Sends a request, asserts the status code and validates the JSON body against `schema`. */
  protected async send<TSchema extends z.ZodType>(
    method: string,
    url: string,
    schema: TSchema,
    { expectedStatus = 200, ...options }: RequestOptions & { expectedStatus?: number } = {},
  ): Promise<z.infer<TSchema>> {
    const response = await this.raw(method, url, options);
    const body = await response.text();
    const details = { status: response.status(), url: response.url(), body };

    if (response.status() !== expectedStatus) {
      throw new ApiContractError(`Expected HTTP ${expectedStatus}`, details);
    }

    let json: unknown;
    try {
      json = JSON.parse(body);
    } catch {
      throw new ApiContractError('Response body is not valid JSON', details);
    }

    const result = schema.safeParse(json);
    if (!result.success) {
      throw new ApiContractError(`Schema validation failed: ${result.error.message}`, details);
    }
    return result.data;
  }
}
