import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

/**
 * Schema for every environment variable the framework reads.
 * Each value has a public default so the suite runs out of the box,
 * while CI or a local `.env` file can override any of them.
 */
const EnvSchema = z.object({
  BASE_URL: z.url().default('https://www.saucedemo.com'),
  API_URL: z.url().default('https://jsonplaceholder.typicode.com'),
  BOOKING_API_URL: z.url().default('https://restful-booker.herokuapp.com'),
  STANDARD_USER: z.string().min(1).default('standard_user'),
  LOCKED_OUT_USER: z.string().min(1).default('locked_out_user'),
  USER_PASSWORD: z.string().min(1).default('secret_sauce'),
  BOOKING_API_USERNAME: z.string().min(1).default('admin'),
  BOOKING_API_PASSWORD: z.string().min(1).default('password123'),
  CI: z
    .string()
    .optional()
    .transform((value) => value !== undefined && value !== '' && value !== 'false'),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment configuration:\n${z.prettifyError(parsed.error)}`);
}

const env = parsed.data;

/** Strongly typed, validated runtime configuration. Import this instead of reading `process.env`. */
export const config = {
  isCI: env.CI,
  ui: {
    baseUrl: env.BASE_URL,
  },
  api: {
    baseUrl: env.API_URL,
    bookingBaseUrl: env.BOOKING_API_URL,
    bookingCredentials: {
      username: env.BOOKING_API_USERNAME,
      password: env.BOOKING_API_PASSWORD,
    },
  },
  users: {
    standard: { username: env.STANDARD_USER, password: env.USER_PASSWORD },
    lockedOut: { username: env.LOCKED_OUT_USER, password: env.USER_PASSWORD },
  },
  paths: {
    authState: path.resolve(__dirname, '../../playwright/.auth/standard-user.json'),
  },
} as const;

export type Config = typeof config;
