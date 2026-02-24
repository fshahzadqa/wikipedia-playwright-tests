// test-data/constants.js
const TEST_DATA = {
  searchTerms: {
    primary: 'Playwright',
    secondary: 'Automation',
    tableArticle: 'List of countries by population'
  },
  keywords: ['automation', 'testing', 'software'],
  sidebarLinks: ['Contents', 'Random article'],
  expectedMessages: {
    pageLoaded: 'Page loaded successfully',
    tableExists: 'Table exists on page',
    rowsGreaterThanZero: 'Table has rows'
  }
};

module.exports = { TEST_DATA };