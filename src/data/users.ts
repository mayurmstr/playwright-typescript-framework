import { config } from '../config/env';

/** A demo-store account and the behaviour the suite expects from it at login. */
export interface UserAccount {
  readonly username: string;
  readonly password: string;
  readonly description: string;
}

const password = config.users.standard.password;

/** Every public demo account that is able to sign in. */
export const ACCEPTED_USERS: readonly UserAccount[] = [
  { username: config.users.standard.username, password, description: 'standard user' },
  { username: 'problem_user', password, description: 'user with UI defects' },
  { username: 'performance_glitch_user', password, description: 'user with slow responses' },
  { username: 'error_user', password, description: 'user with action errors' },
  { username: 'visual_user', password, description: 'user with visual defects' },
];

/** Credential combinations that must be rejected, with the exact error shown to the user. */
export const REJECTED_LOGINS: readonly (UserAccount & { readonly expectedError: string })[] = [
  {
    username: config.users.lockedOut.username,
    password,
    description: 'locked-out user',
    expectedError: 'Epic sadface: Sorry, this user has been locked out.',
  },
  {
    username: config.users.standard.username,
    password: 'wrong_password',
    description: 'valid user with a wrong password',
    expectedError: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    username: 'unknown_user',
    password,
    description: 'unknown user',
    expectedError: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    username: '',
    password,
    description: 'empty username',
    expectedError: 'Epic sadface: Username is required',
  },
  {
    username: config.users.standard.username,
    password: '',
    description: 'empty password',
    expectedError: 'Epic sadface: Password is required',
  },
];
