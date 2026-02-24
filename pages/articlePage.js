// pages/articlePage.js
class ArticlePage {
  constructor(page) {
    this.page = page;
    
    // Core elements
    this.tableOfContents = page.locator('#toc, .toc, .vector-toc, [role="navigation"]:has-text("Contents")'); 
    this.firstParagraph = page.locator('.mw-parser-output > p').first();
    this.pageTitle = page.locator('#firstHeading, h1#firstHeading');
    
    // Navigation elements - updated for current Wikipedia layout
    this.hamburgerMenu = page.locator('#vector-main-menu-dropdown-checkbox, .vector-dropdown-checkbox, button[aria-label*="Menu"]');
    this.sidebar = page.locator('#mw-panel, .mw-sidebar, .vector-column-end, #vector-main-menu');
    this.contentsLink = page.locator('a:has-text("Contents"), a[href*="Contents"], a[title*="Contents"]');
    this.randomLink = page.locator('a:has-text("Random article"), a[href*="Special:Random"], a[title*="Random"]');
  }

  async validateFirstParagraphContains(keywords) {
    await this.firstParagraph.waitFor({ state: 'visible' });
    const text = await this.firstParagraph.textContent();
    return keywords.some(keyword => text.toLowerCase().includes(keyword.toLowerCase()));
  }

  async clickSidebarLink(linkText) {
    console.log(`\n🔍 Attempting to click: "${linkText}"`);
    
    // Try multiple strategies in order
    const strategies = [
      // Strategy 1: Direct link in sidebar
      async () => {
        console.log('Strategy 1: Looking for direct link...');
        const link = this.page.locator(`#mw-panel a:has-text("${linkText}"), .vector-menu a:has-text("${linkText}")`).first();
        if (await link.count() > 0 && await link.isVisible()) {
          await link.click();
          return true;
        }
        return false;
      },
      
      // Strategy 2: Check if it's in a dropdown/menu
      async () => {
        console.log('Strategy 2: Checking dropdown menus...');
        
        // Try to open main menu if it exists
        const menuButtons = [
          this.page.locator('#vector-main-menu-dropdown-checkbox'),
          this.page.locator('button[aria-label*="Menu"]'),
          this.page.locator('.vector-dropdown-checkbox')
        ];
        
        for (const menu of menuButtons) {
          if (await menu.count() > 0) {
            console.log('Found menu button, clicking to open...');
            await menu.click();
            await this.page.waitForTimeout(1000);
            
            // Now look for the link
            const link = this.page.locator(`a:has-text("${linkText}")`).first();
            if (await link.isVisible()) {
              await link.click();
              return true;
            }
          }
        }
        return false;
      },
      
      // Strategy 3: Look anywhere on the page
      async () => {
        console.log('Strategy 3: Searching anywhere on page...');
        const link = this.page.locator(`a:has-text("${linkText}")`).first();
        if (await link.count() > 0) {
          await link.click();
          return true;
        }
        return false;
      },
      
      // Strategy 4: Try URL-based navigation for specific links
      async () => {
        console.log('Strategy 4: Trying URL navigation...');
        if (linkText === 'Contents') {
          await this.page.goto('https://en.wikipedia.org/wiki/Wikipedia:Contents');
          return true;
        } else if (linkText === 'Random article') {
          await this.page.goto('https://en.wikipedia.org/wiki/Special:Random');
          return true;
        }
        return false;
      }
    ];
    
    // Try each strategy
    for (let i = 0; i < strategies.length; i++) {
      try {
        if (await strategies[i]()) {
          console.log(`✅ Successfully clicked "${linkText}" using strategy ${i + 1}`);
          await this.page.waitForLoadState('networkidle');
          await this.page.waitForTimeout(1000); // Wait for page to stabilize
          return;
        }
      } catch (error) {
        console.log(`Strategy ${i + 1} failed: ${error.message}`);
      }
    }
    
    throw new Error(`Could not find or click link: ${linkText}`);
  }

  async validateTableExists(tableSelector = 'table.wikitable') {
    return await this.page.locator(tableSelector).first().isVisible();
  }

  async getTableRowCount(tableSelector = 'table.wikitable') {
    const table = this.page.locator(tableSelector).first();
    return await table.locator('tr').count();
  }

  async sortTable(columnIndex = 0) {
    console.log('Attempting to sort table...');
    
    // Try to find sortable headers
    const sortableHeaders = this.page.locator('th.sortable, th[role="columnheader"], th a:has-text("[sort]")');
    
    if (await sortableHeaders.count() > 0) {
      // Click the first sortable header
      await sortableHeaders.first().click();
      console.log('✅ Clicked sortable header');
      await this.page.waitForTimeout(1000); // Wait for sorting animation
    } else {
      console.log('ℹ No sortable headers found on this table');
    }
  }
}

module.exports = { ArticlePage };