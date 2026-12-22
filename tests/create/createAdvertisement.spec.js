import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { advertisementData, testPhotoPath } from '../../helpers/advertisements.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { CatalogPage } from '../../pages/advertisementListPage.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

async function expectFormError(form, message) {
  await expect(form.form).toContainText(message);
  await expect(form.error(message)).toBeVisible();
}

test('C1: опубликованное объявление видно в профиле, в поиске и на странице объявления', async ({
  authedPage, publicationRequests,
}) => {
  const form = new CreateAdvertisementPage(authedPage);
  const mainPage = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const catalog = new CatalogPage(authedPage);
  const detail = new AdvertisementPage(authedPage);
  const ad = advertisementData();

  await form.open();
  await form.fill(ad, testPhotoPath);
  await form.submit();

  await expect.poll(() => publicationRequests.length, {
    message: 'После публикации браузер должен отправить один запрос создания',
  }).toBe(1);
  const { status, advertisement, error } = await publicationRequests[0];
  if (error) throw error;
  expect(status, 'Статус ответа на публикацию объявления').toBe(201);
  await expect(authedPage).not.toHaveURL(CreateAdvertisementPage.path);

  await mainPage.openProfile();
  await profile.openMyAdvertisements();
  await expect(profile.advertisementTitle(ad.title)).toBeVisible();

  await catalog.open();
  await catalog.search(ad.title);
  await expect(catalog.searchResultLabel(ad.title)).toBeVisible();
  await expect(catalog.cardTitle({ id: advertisement.id, title: ad.title })).toBeVisible();
  await catalog.openAdvertisement(advertisement.id);

  await expect(authedPage).toHaveURL(AdvertisementPage.path(advertisement.id));
  await expect(detail.title).toHaveText(ad.title);
  await expect(detail.description).toHaveText(ad.description);
  await expect(detail.price).toHaveText(AdvertisementPage.pricePattern(ad.price));
  await expect(detail.quantity).toHaveText(AdvertisementPage.quantityPattern(ad.quantity));

  expect(advertisement.photos?.[0]?.url, 'URL загруженной фотографии').toBeTruthy();
  await expect(detail.photo(ad.title)).toBeVisible();
  await detail.scrollToPhoto(ad.title);
  await expect.poll(() => detail.photoWidth(ad.title), {
    message: 'Загруженная фотография должна открываться на странице объявления',
  }).toBeGreaterThan(0);
});

test('C2: пустая форма показывает три ошибки и остаётся открытой', async ({
  authedPage, publicationRequests,
}) => {
  const form = new CreateAdvertisementPage(authedPage);

  await form.open();
  await form.submit();

  await expectFormError(form, 'Введите название объявления');
  await expectFormError(form, 'Добавьте описание');
  await expectFormError(form, 'Загрузите хотя бы одну фотографию');
  await expect(form.form).toBeVisible();
  await expect(authedPage).toHaveURL(CreateAdvertisementPage.path);
  expect(publicationRequests, 'Запрос публикации пустой формы').toHaveLength(0);
});

test('C3: гостя со страницы публикации переводит на страницу входа', async ({ page }) => {
  const form = new CreateAdvertisementPage(page);
  const login = new LoginPage(page);

  await form.open();

  await expect(page).toHaveURL(LoginPage.urlPattern);
  await expect(login.heading).toBeVisible();
});

for (const { name, overrides, message } of [
  {
    name: 'C4: цена выше миллиона блокирует публикацию',
    overrides: { price: 1_000_001 },
    message: 'Цена не должна превышать 1 000 000 ₽',
  },
  {
    name: 'C5: количество больше ста блокирует публикацию',
    overrides: { quantity: 101 },
    message: 'Количество не должно превышать 100',
  },
]) {
  test(name, async ({ authedPage, publicationRequests }) => {
    const form = new CreateAdvertisementPage(authedPage);
    const ad = advertisementData(overrides);

    await form.open();
    await form.fill(ad, testPhotoPath);
    await expect(form.photoPreviews).toHaveCount(1);
    const preview = await form.photoPreviewSource();
    await form.submit();

    await expectFormError(form, message);
    await expect(authedPage).toHaveURL(CreateAdvertisementPage.path);
    await expect(form.form).toBeVisible();
    await expect(form.titleInput).toHaveValue(ad.title);
    await expect(form.descriptionInput).toHaveValue(ad.description);
    await expect(form.priceInput).toHaveValue(String(ad.price));
    await expect(form.quantityInput).toBeVisible();
    await expect(form.quantityInput).toHaveValue(String(ad.quantity));
    await expect(form.photoPreviews).toBeVisible();
    await expect.poll(() => form.photoPreviewSource(), {
      message: 'Фото должно остаться в форме после ошибки',
    }).toBe(preview);
    expect(publicationRequests, 'Форма с ошибкой отправила запрос публикации').toHaveLength(0);
  });
}
