import { BasePage } from './basePage.js';

export class CreateAdvertisementPage extends BasePage {
  static path = '/advertisements/create';

  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');
    this.publishButton = this.form.locator('[data-marker="submit-button"]');
    this.titleInput = this.form.locator('[data-marker="title-input"]');
    this.descriptionInput = this.form.locator('[data-marker="description-input"]');
    this.priceInput = this.form.locator('[data-marker="price-input"]');
    this.quantityToggle = this.form.locator('[data-marker="quantity-toggle"]');
    this.quantityInput = this.form.locator('[name="quantity"], [data-marker="quantity-input"]');
    this.photoInput = this.form.locator('[data-marker="photo-input"]');
    this.photoPreviews = this.form.locator('img[src]');
  }

  async open() {
    await super.open(CreateAdvertisementPage.path, { waitUntil: 'domcontentloaded' });
  }

  error(message) {
    return this.form.getByText(message, { exact: true });
  }

  photoPreviewSource() {
    return this.photoPreviews.getAttribute('src');
  }

  async fill({ title, description, price, quantity }, photoPath) {
    await this.titleInput.fill(title);
    await this.descriptionInput.fill(description);
    await this.priceInput.fill(String(price));
    await this.quantityToggle.click();
    await this.quantityInput.fill(String(quantity));
    await this.photoInput.setInputFiles(photoPath);
  }

  async submit() {
    await this.publishButton.click();
  }
}
