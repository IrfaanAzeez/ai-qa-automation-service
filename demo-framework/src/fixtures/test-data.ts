/**
 * Central test data. In a client project this is where environment-specific
 * users, products, and payloads live — never scattered through test files.
 * All values below are the public demo site's own published test accounts.
 */
export const users = {
  standard: { username: 'standard_user', password: 'secret_sauce' },
  lockedOut: { username: 'locked_out_user', password: 'secret_sauce' },
  wrongPassword: { username: 'standard_user', password: 'not_the_password' },
} as const;

export const products = {
  backpack: { name: 'Sauce Labs Backpack', slug: 'sauce-labs-backpack' },
  bikeLight: { name: 'Sauce Labs Bike Light', slug: 'sauce-labs-bike-light' },
} as const;

export const checkoutCustomer = {
  firstName: 'Demo',
  lastName: 'Customer',
  postalCode: '10001',
} as const;

export const api = {
  postsPath: '/posts',
  knownPostId: 1,
  missingPostId: 999_999,
  newPost: {
    title: 'Automated test post',
    body: 'Created by the Playwright API demo suite.',
    userId: 1,
  },
} as const;
