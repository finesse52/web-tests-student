import { AdvertisementListPage } from './advertisementListPage.js';

export class FavoritesPage extends AdvertisementListPage {
  constructor(page) {
    super(page);
    this.heading = this.content.locator('[data-marker="favorites-title"]');
    this.emptyMessage = this.content.getByText('В избранном пока пусто', { exact: true });
    this.searchInput = this.content.locator('[data-marker="favorites-search"]');
  }

  async open() {
    await super.open('/favorites');
  }

  async search(text) {
    await this.searchInput.fill(text);
  }
}
