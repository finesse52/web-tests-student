import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';

const advertisementEndpoint = '/api/v1/advertisement';
export const testPhotoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function advertisementData(overrides = {}) {
  return {
    title: `QA ${randomUUID().replaceAll('-', '')}`,
    description: 'Тестовое объявление для проверки публикации и избранного.',
    price: 1234,
    quantity: 2,
    ...overrides,
  };
}

export function isCreateAdvertisementRequest(request) {
  return request.method() === 'POST' && new URL(request.url()).pathname === advertisementEndpoint;
}

export async function createAdvertisement(request, session, { title, description, price, quantity }) {
  const response = await request.post(advertisementEndpoint, {
    headers: { Authorization: `Bearer ${session.token}` },
    multipart: { title, description, price, quantity, photos: createReadStream(testPhotoPath) },
  });

  if (!response.ok()) {
    throw new Error(`Не удалось создать объявление «${title}»: HTTP ${response.status()}`);
  }

  return response.json();
}

export async function deleteOwnedAdvertisement(request, { token, user }, id) {
  const options = { headers: { Authorization: `Bearer ${token}` }, params: { id } };
  const response = await request.get(advertisementEndpoint, options);

  if (response.status() === 404) return;
  if (response.status() !== 200) {
    throw new Error(`Не удалось проверить владельца объявления ${id}: HTTP ${response.status()}`);
  }

  const advertisement = await response.json();
  if (!user.id || advertisement.id !== id || advertisement.user_id !== user.id) {
    throw new Error(`Объявление ${id} не совпадает с данными тестового владельца`);
  }

  const removed = await request.delete(advertisementEndpoint, options);
  if (removed.status() !== 204 && removed.status() !== 404) {
    throw new Error(`Не удалось удалить объявление ${id}: HTTP ${removed.status()}`);
  }
}
