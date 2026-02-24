// tests/navigation.spec.js
const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/homepage');
const { ArticlePage } = require('../pages/articlePage');
const { TEST_DATA } = require('../test-data/constants');

test.describe('Wikipedia Navigation Workflow', () => {
  test('should navigate using sidebar links', async ({ page }) => {
    test.setTimeout(60000);
    
    console.log('\n🚀 Navigation test started');
    
    const homepage = new HomePage(page);
    const articlePage = new ArticlePage(page);

    // Setup: Navigate to an article first
    console.log('\n📝 Setup: Navigate to Wikipedia and search');
    await homepage.navigate();
    await homepage.selectEnglish();
    await homepage.search('Software testing');
    
    console.log('✅ Setup complete. Current URL:', page.url());
    
    // Take screenshot before navigation
    await page.screenshot({ path: 'before-navigation.png', fullPage: true });
    console.log('📸 Screenshot saved: before-navigation.png');

    // ===================================================
    // 🔍 TEMPORARY DEBUG CODE - Add this section
    // ===================================================
    console.log('\n🔍 DEBUG: Analyzing page links...');
    
    // Count all links on the page
    const allLinks = await page.locator('a').all();
    console.log(`Total links on page: ${allLinks.length}`);

    // Find all links containing "Contents"
    const contentsLinks = await page.locator('a:has-text("Contents")').all();
    console.log(`Found ${contentsLinks.length} links with "Contents":`);

    for (let i = 0; i < contentsLinks.length; i++) {
      const link = contentsLinks[i];
      const text = await link.textContent();
      const href = await link.getAttribute('href');
      const visible = await link.isVisible();
      const boundingBox = await link.boundingBox();
      console.log(`  ${i}: text="${text?.trim()}"`);
      console.log(`     href="${href}"`);
      console.log(`     visible=${visible}`);
      console.log(`     position: x=${boundingBox?.x}, y=${boundingBox?.y}`);
    }

    // Find all links containing "Random"
    const randomLinks = await page.locator('a:has-text("Random")').all();
    console.log(`\nFound ${randomLinks.length} links with "Random":`);

    for (let i = 0; i < randomLinks.length; i++) {
      const link = randomLinks[i];
      const text = await link.textContent();
      const href = await link.getAttribute('href');
      const visible = await link.isVisible();
      console.log(`  ${i}: text="${text?.trim()}", href="${href}", visible=${visible}`);
    }

    // Also check for menu buttons that might hide these links
    const menuButtons = await page.locator('button[aria-label*="Menu"], .vector-dropdown, #vector-main-menu-dropdown-checkbox').all();
    console.log(`\nFound ${menuButtons.length} menu buttons:`);
    
    for (let i = 0; i < menuButtons.length; i++) {
      const button = menuButtons[i];
      const html = await button.evaluate(el => el.outerHTML);
      console.log(`  Menu ${i}: ${html.substring(0, 100)}...`);
    }

    console.log('\n🔍 DEBUG: Analysis complete. Check the console output to see where your links are!');
    // ===================================================
    // END OF TEMPORARY DEBUG CODE
    // ===================================================

    // Test navigation for each sidebar link
    const linksToTest = ['Contents', 'Random article'];
    let passedCount = 0;
    
    for (const link of linksToTest) {
      await test.step(`Navigate to ${link}`, async () => {
        console.log(`\n🔍 Testing: ${link}`);
        
        // Store current URL before clicking
        const beforeUrl = page.url();
        console.log('📍 Before URL:', beforeUrl);
        
        try {
          // 1. Click sidebar link
          await articlePage.clickSidebarLink(link);
          
          // 2. Validate new page loads (URL changed)
          const afterUrl = page.url();
          console.log('📍 After URL:', afterUrl);
          expect(afterUrl).not.toBe(beforeUrl);
          expect(afterUrl).toContain('wiki');
          
          // 3. Validate page title is not empty
          await page.waitForSelector('#firstHeading', { timeout: 5000 });
          const title = await articlePage.pageTitle.textContent();
          expect(title?.length).toBeGreaterThan(0);
          console.log(`📄 Page title: "${title}"`);
          
          // Take screenshot after navigation
          await page.screenshot({ path: `after-${link.replace(' ', '-')}.png`, fullPage: true });
          console.log(`📸 Screenshot saved: after-${link.replace(' ', '-')}.png`);
          
          passedCount++;
          console.log(`✅ ${link} test passed`);
          
        } catch (error) {
          console.log(`❌ ${link} test failed:`, error.message);
          
          // Take screenshot on failure
          await page.screenshot({ path: `failed-${link.replace(' ', '-')}.png`, fullPage: true });
          console.log(`📸 Failure screenshot saved: failed-${link.replace(' ', '-')}.png`);
          
          throw error;
        }
      });
    }
    
    console.log(`\n🎯 Navigation test completed: ${passedCount}/${linksToTest.length} passed`);
  });
});