import { test as authTest, expect } from './auth.fixture.js';
import {
  createAdvertisement,
  deleteOwnedAdvertisement,
  isCreateAdvertisementRequest,
} from '../helpers/advertisements.js';

export const test = authTest.extend({
  testAdvertisements: async ({ request, accountSession }, use) => {
    if (!accountSession.user.id) {
      throw new Error('В ответе авторизации отсутствует ID учебного продавца');
    }

    const ids = new Set();
    const remember = (advertisement) => {
      if (!advertisement?.id) {
        throw new Error('Ответ создания объявления не содержит ID для очистки');
      }

      ids.add(advertisement.id);
      return advertisement;
    };

    try {
      await use({
        create: async (data) => remember(await createAdvertisement(request, accountSession, data)),
        remember,
      });
    } finally {
      const results = await Promise.allSettled(
        [...ids].map((id) => deleteOwnedAdvertisement(request, accountSession, id)),
      );
      const failures = results.filter((result) => result.status === 'rejected');
      if (failures.length) {
        throw new Error(failures.map(({ reason }) => reason.message).join('\n'));
      }
    }
  },

  publicationRequests: async ({ page, testAdvertisements }, use) => {
    const submissions = [];
    const onRequest = (request) => {
      if (!isCreateAdvertisementRequest(request)) return;

      const submission = request.response().then(async (response) => {
        if (!response) {
          throw new Error('Браузер отправил запрос публикации, но не получил ответ');
        }

        const status = response.status();
        const advertisement = response.ok()
          ? testAdvertisements.remember(await response.json())
          : undefined;
        return { status, advertisement };
      }).catch((error) => ({ error }));
      submissions.push(submission);
    };

    page.on('request', onRequest);
    try {
      await use(submissions);
    } finally {
      page.off('request', onRequest);
      const results = await Promise.all(submissions);
      const failures = results.flatMap(({ error }) => error ? [error.message] : []);
      if (failures.length) {
        throw new Error(failures.join('\n'));
      }
    }
  },
});

export { expect };
