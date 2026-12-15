import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { applyAuthToLocalStorage, login } from '../helpers/auth.js';

export const test = base.extend({
  accountSession: async ({ request }, use) => {
    await use(await login(request, loadCredentials()));
  },

  authedPage: async ({ accountSession, page }, use) => {
    await applyAuthToLocalStorage(page, accountSession);
    await use(page);
  },
});

export { expect };
