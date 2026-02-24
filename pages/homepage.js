// pages/homepage.js
class HomePage {
  constructor(page) {
    this.page = page;
    this.url = 'https://www.wikipedia.org';
    
    // CORRECT SELECTORS for Wikipedia
    this.englishLink = page.locator('#js-link-box-en'); // Main English link
    this.searchInput = page.locator('#searchInput'); // Search input field
  }

  async navigate() {
    console.log('Navigating to Wikipedia...');
    await this.page.goto(this.url, { waitUntil: 'domcontentloaded' });
  }

  async selectEnglish() {
    console.log('Selecting English language...');
    
    // Wait for the page to load
    await this.page.waitForLoadState('domcontentloaded');
    
    // Make sure the English link is visible
    await this.englishLink.waitFor({ state: 'visible', timeout: 10000 });
    
    // Click the English link
    await this.englishLink.click();
    
    // Wait for navigation to English Wikipedia
    await this.page.waitForURL('**/en.wikipedia.org/**', { timeout: 10000 });
    await this.page.waitForLoadState('networkidle');
    
    console.log('Successfully navigated to English Wikipedia');
  }

  async search(term) {
    console.log(`Searching for: "${term}"...`);
    
    // Wait for search input to be visible on the English Wikipedia page
    await this.searchInput.waitFor({ state: 'visible', timeout: 10000 });
    
    // Fill in the search term
    await this.searchInput.fill(term);
    
    // Press Enter to submit the search
    await this.searchInput.press('Enter');
    
    // Wait for navigation to the article page
    await this.page.waitForURL(`**/wiki/${term.replace(/ /g, '_')}**`, { 
      timeout: 10000,
      waitUntil: 'networkidle'
    });
    
    console.log('Search submitted, navigated to article page');
  }
}

module.exports = { HomePage };