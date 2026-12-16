// fm-catshot.mjs (foreman): the TEST MODE category list at 844x390, scrolled to the bottom (the
// ENDLESS ROADS card's picture). Prints "PNG <name> <base64>".   node tools/scratch/fm-catshot.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2,
  isMobile: true, hasTouch: true });
const page = await ctx.newPage(), errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto(`${server.url}/?touch=1&menu=1&guide=0`);
await page.waitForSelector('#menu button', { timeout: 60000 });
await page.waitForTimeout(1500);
await page.locator('#menu button', { hasText: 'TEST MODE' }).first().click();
await page.waitForTimeout(4000);
await page.evaluate(() => { for (const el of document.querySelectorAll('#menu *')) el.scrollTop = 99999; });
await page.waitForTimeout(600);
console.log(`PNG fm-cats.png ${(await page.screenshot()).toString('base64')}`);
console.log('errors', errors.length);
await browser.close();
await server.stop();
process.exit(0);
