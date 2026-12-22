import { BasePage } from './basePage.js';

export class LoginPage extends BasePage {
  static urlPattern = /\/auth\/login(?:\?.*)?$/;

  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Вход в аккаунт', exact: true });
  }
}
