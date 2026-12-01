# UI-тесты Testboard

Учебный проект на JavaScript и Playwright Test для [Testboard](https://testboard.avito.com/).

## Текущая практика

Первый тест пустой формы входа перенесён на Page Object. В `tests/practice/login.spec.js` находятся три независимых сценария:

| Сценарий | Подготовка | Проверка |
| --- | --- | --- |
| Пустая форма | Гостевой контекст | Ошибки «Email обязателен» и «Пароль обязателен» |
| Вход через API | Отдельный контекст с сессией учебного аккаунта | Email аккаунта виден в профиле |
| Регистрация (дополнительный) | Гостевой контекст и уникальный email | После регистрации в профиле виден созданный email |

Тест регистрации создаёт нового пользователя при каждом запуске. Другие тесты не зависят от него.

## Структура

- `pages/` — локаторы и действия главной страницы, попапа входа, регистрации и профиля. `MainPage` наследуется от `BasePage`.
- `helpers/auth.js` — вход через `/api/v1/auth/login` и установка сессии в localStorage страницы.
- `fixtures/auth.fixture.js` — фикстура `authedPage` для теста профиля. Гостевые тесты используют обычный `page`.
- `configs/environment.js` — `BASE_URL` и проверка учётных данных из локального `.env`.
- `tests/practice/login.spec.js` — сценарии и проверки результата через `expect`.

## Подготовка

Нужны Node.js 22.15 или новее и Chromium для Playwright:

```bash
npm ci
npx playwright install chromium
cp -n .env.example .env
```

Заполните в `.env` `E2E_USER_EMAIL` и `E2E_USER_PASSWORD` существующего учебного аккаунта Testboard. `BASE_URL` можно оставить без изменений. `.env` и результаты запусков исключены из Git; в `.env.example` не должно быть настоящих данных.

## Запуск

```bash
npm test -- tests/practice
npm test -- tests/practice -g 'пустая форма'
npm test -- tests/practice -g 'вход через API'
npm test -- tests/practice -g 'регистрация через форму'
npm test -- tests/practice --repeat-each=3
npm run report
```

При падении Playwright сохраняет screenshot и trace в `test-results/`. Откройте trace из HTML-отчёта или командой `npx playwright show-trace путь/к/trace.zip`.

Первая практика описана в [docs/01-first-test.md](docs/01-first-test.md), текущая архитектура — в [docs/02-architecture.md](docs/02-architecture.md). [Лабораторная работа](docs/03-laboratory.md) относится к следующему этапу.
