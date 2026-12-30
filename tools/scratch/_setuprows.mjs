// _setuprows.mjs <out.png> - the Test race setup with VS AI on, the whole panel (upright phone)
import { startServer, launchBrowser } from '../lib/browser.mjs';

const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 440, height: 1500 },
  deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
page.setDefaultTimeout(240000);
await page.goto(`${server.url}/?touch=1&pc=1&guide=0&menu=1&noaudio=1&loadscreen=0&story=0&testlimits=1&rankslider=1&careerramp=1`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 240000 });
await page.waitForTimeout(3000);
if (await page.locator('button.tapbtn').count()) {
  await page.locator('button.tapbtn').first().click({ force: true, noWaitAfter: true });
}
await page.waitForTimeout(3000);
for (const words of ['TEST MODE', 'CIRCUITS', 'CASTLE KUM', 'VS AI']) {
  const isHit = await page.evaluate((text) => {
    const hit = [...document.querySelectorAll('button')].find((button) => button.offsetParent
      && button.textContent.toUpperCase().includes(text));
    hit?.click();
    return !!hit;
  }, words);
  console.log(words, isHit);
  await page.waitForTimeout(1500);
}
await page.screenshot({ path: process.argv[2] || 'setuprows.png' });
await browser.close();
server.stop?.();
process.exit(0);
