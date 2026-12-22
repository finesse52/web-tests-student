import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { advertisementData } from '../../helpers/advertisements.js';
import { CatalogPage } from '../../pages/advertisementListPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

async function expectFavoriteState(list, id, selected) {
  await expect(list.favoriteButton(id)).toBeVisible();
  await expect.poll(() => list.favoriteState(id), {
    message: `Состояние сердечка у объявления ${id}`,
  }).toBe(String(selected));
}

async function expectFavoriteCard(favorites, advertisement) {
  await expect(favorites.cardTitle(advertisement)).toBeVisible();
  await expectFavoriteState(favorites, advertisement.id, true);
}

test('F1: у гостя без избранных объявлений видна пустая страница', async ({ page }) => {
  const favorites = new FavoritesPage(page);

  await favorites.open();

  await expect(favorites.heading).toBeVisible();
  await expect(favorites.heading).toHaveText('Избранное');
  await expect(favorites.emptyState, 'Видно сообщение о пустом избранном').toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
});

test('F2: гость добавляет объявление из каталога в избранное', async ({
  page, testAdvertisements,
}) => {
  const ad = await testAdvertisements.create(advertisementData());
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await catalog.search(ad.title);
  await expectFavoriteState(catalog, ad.id, false);
  await catalog.toggleFavorite(ad.id);
  await expectFavoriteState(catalog, ad.id, true);
  await favorites.open();

  await expectFavoriteCard(favorites, ad);
});

test('F3: после обновления избранного карточка и выбранное сердечко остаются', async ({
  page, testAdvertisements,
}) => {
  const ad = await testAdvertisements.create(advertisementData());
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await catalog.addToFavorites(ad);
  await favorites.open();
  await expectFavoriteCard(favorites, ad);
  await favorites.reload();

  await expectFavoriteCard(favorites, ad);
});

test('F4: удаление карточки из избранного сбрасывает сердечко в каталоге', async ({
  page, testAdvertisements,
}) => {
  const ad = await testAdvertisements.create(advertisementData());
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await catalog.addToFavorites(ad);
  await favorites.open();
  await expectFavoriteCard(favorites, ad);
  await favorites.toggleFavorite(ad.id);

  await expect(favorites.emptyState).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);

  await catalog.open();
  await catalog.search(ad.title);
  await expectFavoriteState(catalog, ad.id, false);
});

test('F5: поиск без совпадений скрывает карточки, а очистка возвращает обе', async ({
  page, testAdvertisements,
}) => {
  const first = await testAdvertisements.create(advertisementData());
  const second = await testAdvertisements.create(advertisementData());
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await catalog.addToFavorites(first);
  await catalog.addToFavorites(second);
  await favorites.open();
  await expectFavoriteCard(favorites, first);
  await expectFavoriteCard(favorites, second);

  await favorites.search('Несуществующий товар');
  await expect(favorites.emptyState).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);

  await favorites.search('');
  await expectFavoriteCard(favorites, first);
  await expectFavoriteCard(favorites, second);
});
