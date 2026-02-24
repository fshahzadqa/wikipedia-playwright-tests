// utils/helpers.js
class Helpers {
  static async waitForElementAndClick(element) {
    await element.waitFor({ state: 'visible' });
    await element.click();
  }

  static async getTextContent(locator) {
    return await locator.textContent();
  }

  static async takeScreenshot(page, name) {
    await page.screenshot({ path: `screenshots/${name}.png` });
  }

  static async retry(fn, retries = 3) {
    for (let i = 0; i < retries; i++) {
      try {
        return await fn();
      } catch (error) {
        if (i === retries - 1) throw error;
      }
    }
  }
}

module.exports = { Helpers };