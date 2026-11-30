// Evergreen supporting-site capture: four pages at desktop and mobile. Preview on :4040 first.
import { chromium } from '@playwright/test';
const out = 'references/analysis/evergreen-polish/';
const browser = await chromium.launch({ channel: 'msedge' });
for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'mobile']]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  for (const [path, name] of [['/', 'home'], ['/about/', 'about'], ['/pricing/', 'pricing'], ['/contact/', 'contact']]) {
    await page.goto('http://127.0.0.1:4040' + path);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${out}${name}-${tag}.png`, fullPage: true });
  }
  await page.goto('http://127.0.0.1:4040/pricing/');
  await page.locator('label[for="bill-annual"]').click();
  console.log(tag, await page.locator('.plan--featured .price:visible').innerText());
  await page.screenshot({ path: `${out}pricing-annual-${tag}.png`, fullPage: tag === 'mobile' });
  await page.close();
}
await browser.close();
console.log('captured');
