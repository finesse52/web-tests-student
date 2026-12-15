export class BasePage {
  constructor(page) {
    this.page = page;
  }

  async open(path = '/', options) {
    await this.page.goto(path, options);
  }
}
