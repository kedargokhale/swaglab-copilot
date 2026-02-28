/**
 * Base Page Object - Contains common page operations
 */
class BasePage {
  constructor(page) {
    this.page = page;
  }

  async goto(url) {
    await this.page.goto(url);
  }

  async fillInput(selector, text) {
    await this.page.fill(selector, text);
  }

  async click(selector) {
    await this.page.click(selector);
  }

  async getText(selector) {
    return await this.page.textContent(selector);
  }

  async isVisible(selector) {
    return await this.page.isVisible(selector);
  }

  async waitForNav() {
    await this.page.waitForLoadState('networkidle');
  }

  async screenshot(filename) {
    await this.page.screenshot({ path: filename });
  }
}

module.exports = BasePage;
