import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { advertisementData } from '../../helpers/advertisements.js';
import { CatalogPage } from '../../pages/advertisementListPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

async function expectFavoriteState(button, selected) {
  await expect(button).toBeVisible();
  await expect(button, 'Состояние сердечка в карточке объявления')
    .toHaveAttribute('data-favorited', String(selected));
}

async function addToFavorites(catalog, { id, title }) {
  await catalog.search(title);
  const button = catalog.favoriteButton(id);

  await expectFavoriteState(button, false);
  await button.click();
  await expectFavoriteState(button, true);
}

async function expectFavoriteCard(favorites, advertisement) {
  await expect(favorites.cardTitle(advertisement)).toBeVisible();
  await expectFavoriteState(favorites.favoriteButton(advertisement.id), true);
}

test('F1: у гостя без избранных объявлений видна пустая страница', async ({ page }) => {
  const favorites = new FavoritesPage(page);

  await favorites.open();

  await expect(favorites.heading).toBeVisible();
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
});

test('F2: гость добавляет объявление из каталога в избранное', async ({
  page, testAdvertisements,
}) => {
  const ad = await testAdvertisements.create(advertisementData());
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await addToFavorites(catalog, ad);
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
  await addToFavorites(catalog, ad);
  await favorites.open();
  await expectFavoriteCard(favorites, ad);
  await page.reload();

  await expectFavoriteCard(favorites, ad);
});

test('F4: удаление карточки из избранного сбрасывает сердечко в каталоге', async ({
  page, testAdvertisements,
}) => {
  const ad = await testAdvertisements.create(advertisementData());
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await addToFavorites(catalog, ad);
  await favorites.open();
  await expectFavoriteCard(favorites, ad);
  await favorites.favoriteButton(ad.id).click();

  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);

  await catalog.open();
  await catalog.search(ad.title);
  await expectFavoriteState(catalog.favoriteButton(ad.id), false);
});

test('F5: поиск без совпадений скрывает карточки, а очистка возвращает обе', async ({
  page, testAdvertisements,
}) => {
  const first = await testAdvertisements.create(advertisementData());
  const second = await testAdvertisements.create(advertisementData());
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await addToFavorites(catalog, first);
  await addToFavorites(catalog, second);
  await favorites.open();
  await expectFavoriteCard(favorites, first);
  await expectFavoriteCard(favorites, second);

  await favorites.search('Несуществующий товар');
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);

  await favorites.search('');
  await expectFavoriteCard(favorites, first);
  await expectFavoriteCard(favorites, second);
});
