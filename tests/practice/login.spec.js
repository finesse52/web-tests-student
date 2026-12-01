import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/auth.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { RegistrationPage } from '../../pages/registrationPage.js';

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);

  await mainPage.open();
  await mainPage.openLogin();
  await loginPopup.submit();

  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('вход через API показывает email своего аккаунта в профиле', async ({ authedPage }) => {
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);
  const { email } = loadCredentials();

  await mainPage.open();
  await mainPage.openProfile();

  await expect(profilePage.heading).toBeVisible();
  await expect(profilePage.email(email)).toBeVisible();
});

test('регистрация через форму показывает email нового аккаунта в профиле', async ({ page }) => {
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  const registrationPage = new RegistrationPage(page);
  const profilePage = new ProfilePage(page);
  const email = `qa-ui-${randomUUID()}@example.com`;

  await mainPage.open();
  await mainPage.openLogin();
  await loginPopup.openRegistration();

  await expect(page).toHaveURL(/\/auth\/register$/);
  await expect(registrationPage.heading).toBeVisible();

  await registrationPage.fill({
    firstName: 'Тест',
    lastName: 'Автоматизация',
    email,
    password: 'Practice2026!',
    birthdate: '2000-01-01',
  });
  await registrationPage.submit();
  await expect(page).toHaveURL('/');
  await mainPage.openProfile();

  await expect(profilePage.heading).toBeVisible();
  await expect(profilePage.email(email)).toBeVisible();
});
