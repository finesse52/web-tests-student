import { BasePage } from './basePage.js';

export class AdvertisementListPage extends BasePage {
  constructor(page) {
    super(page);
    this.content = page.getByRole('main');
    this.cards = this.content.locator('[data-marker="advertisement-card"]');
  }

  advertisementLink(id) {
    return this.page.locator(`a[href="/advertisements/${id}"]`);
  }

  card(id) {
    return this.cards.filter({ has: this.advertisementLink(id) });
  }

  cardTitle({ id, title }) {
    return this.card(id).locator('[data-marker="ad-card-title"]')
      .and(this.page.getByText(title, { exact: true }));
  }

  favoriteButton(id) {
    return this.card(id).locator('[data-marker="favorite-button"]');
  }

  async toggleFavorite(id) {
    await this.favoriteButton(id).click();
  }

  favoriteState(id) {
    return this.favoriteButton(id).getAttribute('data-favorited');
  }
}

export class CatalogPage extends AdvertisementListPage {
  constructor(page) {
    super(page);
    this.searchInput = this.content.locator('[data-marker="search-input"]');
  }

  async search(title) {
    await this.searchInput.fill(title);
    await this.searchInput.press('Enter');
  }

  async addToFavorites({ id, title }) {
    await this.search(title);
    await this.toggleFavorite(id);
  }

  searchResultLabel(title) {
    return this.content.getByText(`«${title}»:`, { exact: true });
  }

  async openAdvertisement(id) {
    await this.card(id).locator(this.advertisementLink(id)).click();
  }
}
