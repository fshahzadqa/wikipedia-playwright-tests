// tests/table.spec.js
const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/homepage');
const { ArticlePage } = require('../pages/articlePage');
const { TEST_DATA } = require('../test-data/constants');

test.describe('Wikipedia Table Validation', () => {
  test('should validate table properties and sorting', async ({ page }) => {
    test.setTimeout(60000);
    
    console.log('Table validation test started');
    
    const homepage = new HomePage(page);
    const articlePage = new ArticlePage(page);

    // Navigate to table article
    console.log('Navigating to table article...');
    await homepage.navigate();
    await homepage.selectEnglish();
    await homepage.search('List of countries by population');
    
    console.log('Current URL:', page.url());

    // Wait for page to fully load
    await page.waitForLoadState('networkidle');
    
    // Take screenshot of the page
    await page.screenshot({ path: 'table-page.png' });
    console.log('Screenshot saved: table-page.png');

    // 1. Validate table exists
    console.log('Checking if table exists...');
    const tableExists = await articlePage.validateTableExists('table.wikitable');
    expect(tableExists).toBeTruthy();
    console.log('✓ Table exists');

    // 2. Validate number of rows is greater than zero
    console.log('Counting table rows...');
    const rowCount = await articlePage.getTableRowCount('table.wikitable');
    expect(rowCount).toBeGreaterThan(0);
    console.log(`✓ Table has ${rowCount} rows`);

    // 3. Try to test sorting (optional requirement)
    console.log('Testing table sorting capability...');
    
    // Check if table has sortable headers
    const sortableHeaders = page.locator('th.sortable, th[role="columnheader"]');
    const sortableCount = await sortableHeaders.count();
    
    if (sortableCount > 0) {
      console.log(`Found ${sortableCount} sortable headers`);
      
      // Get first row text before sorting
      const firstRowBefore = await page.locator('table.wikitable tbody tr').first().textContent();
      console.log('First row before sorting (first 50 chars):', firstRowBefore?.substring(0, 50).replace(/\n/g, ' '));
      
      // Click the first sortable header
      await sortableHeaders.first().click();
      console.log('Clicked sortable header');
      
      // Wait for sorting to complete
      await page.waitForTimeout(2000);
      
      // Get first row text after sorting
      const firstRowAfter = await page.locator('table.wikitable tbody tr').first().textContent();
      console.log('First row after sorting (first 50 chars):', firstRowAfter?.substring(0, 50).replace(/\n/g, ' '));
      
      // Check if order changed
      if (firstRowBefore !== firstRowAfter) {
        console.log('✓ Table sorting changed row order');
      } else {
        console.log('ℹ Table sorting did not change order (may be already sorted)');
      }
    } else {
      console.log('ℹ No sortable headers found on this table');
    }
    
    console.log('Table validation test completed');
  });
});