// tests/search.spec.js
const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/homepage');
const { ArticlePage } = require('../pages/articlePage');
const { TEST_DATA } = require('../test-data/constants');

test.describe('Wikipedia Search Workflow', () => {
  test('should search for a term and validate article page', async ({ page }) => {
    // Increase timeout for this test if needed
    test.setTimeout(60000);
    
    // Move console.log HERE, inside the test where page is available
    console.log('Test started, page object is available');
    
    const homepage = new HomePage(page);
    const articlePage = new ArticlePage(page);

    // 1. Navigate to Wikipedia
    console.log('Navigating to Wikipedia...');
    await homepage.navigate();
    
    // 2. Select English
    console.log('Selecting English...');
    await homepage.selectEnglish();
    
    // Debug: Check current URL
    console.log('Current URL after English selection:', page.url());
    
    // 3. Search for a specific term
    console.log(`Searching for: ${TEST_DATA.searchTerms.primary}...`);
    await homepage.search(TEST_DATA.searchTerms.primary);
    
    // Debug: Check URL after search
    console.log('Current URL after search:', page.url());
    
    // 4. Validate article page loads
    await expect(page).toHaveURL(/.*wiki\/Playwright/);
    
    // 5. Validate table of contents exists
    console.log('Checking for table of contents...');
    await expect(articlePage.tableOfContents).toBeVisible({ timeout: 10000 });
    
    // 6. Validate first paragraph contains text
    console.log('Checking first paragraph...');
    const paragraphText = await articlePage.firstParagraph.textContent();
    expect(paragraphText.length).toBeGreaterThan(50);
    console.log(`First paragraph length: ${paragraphText.length} characters`);
    
    // Optional: Check for keywords
    const hasKeywords = await articlePage.validateFirstParagraphContains(TEST_DATA.keywords);
    console.log(`Paragraph contains keywords: ${hasKeywords}`);
    
    console.log('Test completed successfully!');
  });
});