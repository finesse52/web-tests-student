import { BasePage } from './basePage.js';

export class AdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.content = page.locator('[data-marker="ad-detail-page"]');
    this.title = this.content.locator('[data-marker="ad-title"]');
    this.description = this.content.locator('[data-marker="ad-description"]');
    this.price = this.content.locator('[data-marker="ad-price"]');
    this.quantity = this.content.locator('[data-marker="ad-quantity"]');
  }

  photo(title) {
    return this.content.getByRole('img', { name: `${title} - фото 1`, exact: true });
  }
}
