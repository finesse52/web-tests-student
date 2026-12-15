import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Профиль и настройки' });
    this.myAdvertisements = page.locator('a[data-marker="my-ads-link"]');
  }

  email(email) {
    return this.page.getByText(email, { exact: true });
  }

  async openMyAdvertisements() {
    await this.myAdvertisements.click();
  }

  advertisementTitle(title) {
    return this.page.getByRole('main').getByText(title, { exact: true });
  }
}
