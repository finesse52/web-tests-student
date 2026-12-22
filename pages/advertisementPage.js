import { BasePage } from './basePage.js';

export class AdvertisementPage extends BasePage {
  static path(id) {
    return `/advertisements/${id}`;
  }

  static pricePattern(price) {
    const formattedPrice = new Intl.NumberFormat('ru-RU').format(price).replace(/\s/g, '\\s?');
    return new RegExp(`^${formattedPrice}(?:[.,]00)?\\s*₽$`);
  }

  static quantityPattern(quantity) {
    return new RegExp(`^\\D*${quantity}\\D*$`);
  }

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

  async scrollToPhoto(title) {
    await this.photo(title).scrollIntoViewIfNeeded();
  }

  photoWidth(title) {
    return this.photo(title).evaluate((image) => image.naturalWidth);
  }
}
