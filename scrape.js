const { chromium } = require('playwright');

const seeds = [33, 34, 35, 36, 37, 38, 39, 40, 41, 42];
const BASE_URL = 'https://sanand0.github.io/tdsdata/js_table/';

async function scrapeTableNumbers(page, url) {
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });

  // Wait for JS-rendered table cells to appear
  await page.waitForSelector('table td', { timeout: 30000 });

  const numbers = await page.evaluate(() => {
    const cells = document.querySelectorAll('table td, table th');
    const nums = [];
    cells.forEach(cell => {
      const text = cell.textContent.trim();
      // Only parse cells that are purely numeric (integer or decimal)
      if (/^-?\d+(\.\d+)?$/.test(text)) {
        nums.push(parseFloat(text));
      }
    });
    return nums;
  });

  const sum = numbers.reduce((acc, n) => acc + n, 0);
  console.log(`Seed ${url.split('seed=')[1]} => ${numbers.length} numbers, sum = ${sum}`);
  return sum;
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  let totalSum = 0;

  for (const seed of seeds) {
    const url = `${BASE_URL}?seed=${seed}`;
    try {
      const sum = await scrapeTableNumbers(page, url);
      totalSum += sum;
    } catch (err) {
      console.error(`Error scraping seed ${seed}: ${err.message}`);
    }
  }

  await browser.close();

  console.log('\n========================================');
  console.log(`TOTAL SUM ACROSS ALL SEEDS (33-42): ${totalSum}`);
  console.log('========================================');
})();
