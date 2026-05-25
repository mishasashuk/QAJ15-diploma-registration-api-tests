import { test as baseTest } from '@playwright/test';
import { Controller } from '../../src/controllers/Controller';
import 'dotenv/config';

interface ExtendedFixture {
  authorizedController: Controller;
  unauthorizedController: Controller;
  invalidTokenController: Controller;
}

export const test = baseTest.extend<ExtendedFixture>({
  authorizedController: async ({ playwright }, use) => {
    const baseURL = 'https://api.jsonbin.io';

    const authorizedRequest = await playwright.request.newContext({
      extraHTTPHeaders: {
        'X-Master-Key': process.env.JSONBIN_MASTER_KEY as string,
      },
    });

    const controller = new Controller(authorizedRequest, baseURL);

    await use(controller);
  },

  unauthorizedController: async ({ request }, use) => {
    const baseURL = 'https://api.jsonbin.io';

    const controller = new Controller(request, baseURL);

    await use(controller);
  },

  invalidTokenController: async ({ playwright }, use) => {
    const baseURL = 'https://api.jsonbin.io';

    const invalidRequest = await playwright.request.newContext({
      extraHTTPHeaders: {
        'X-Master-Key': 'invalid_token',
      },
    });

    const controller = new Controller(invalidRequest, baseURL);

    await use(controller);
  },
});

export { expect } from '@playwright/test';
