import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Профиль и настройки' });
  }

  email(email) {
    return this.page.getByText(email, { exact: true });
  }
}
