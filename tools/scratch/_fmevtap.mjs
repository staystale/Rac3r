// _fmevtap.mjs LINKPARAMS CODEFILE - how long the EVENTS row's tap takes with a real save, first and
// second time, and the first row inside it (the link's own switches, phone size)
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [params, codeFile] = process.argv.slice(2), code = readFileSync(codeFile, 'utf8').trim();
const server = await startServer(), browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 440, height: 746 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 2 });
await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
const tap = (words) => page.evaluate((text) => {
  const hit = [...document.querySelectorAll('button')].find((each) => each.offsetParent
    && each.textContent.toUpperCase().includes(text));
  const began = performance.now();
  hit?.click();
  return hit ? Math.round(performance.now() - began) : -1;
}, words);
await page.goto(server.url + '/?' + params + '&menu=1&noaudio=1', { timeout: 120000 });
await page.locator('button.tapbtn').first().click({ timeout: 90000, force: true })
  .catch(() => undefined);
await page.waitForTimeout(6000);
for (const step of ['STORY', 'PASTE A SAVE CODE', 'CODE', 'LOAD']) {
  if (step === 'CODE') await page.locator('textarea:visible').first().fill(code);
  else await tap(step);
  await page.waitForTimeout(2500);
}
await page.waitForTimeout(15000);
console.log('EVENTS first', await tap('EVENTS'), 'ms');
await page.waitForTimeout(1500);
await page.screenshot({ path: '../_evtap.png' });
console.log('first list', await tap('EVENT ·'), 'ms; back', await tap('BACK'), 'ms');
await page.waitForTimeout(800);
console.log('home', await tap('BACK TO THE GARAGE'), 'ms');
await page.waitForTimeout(4000);
console.log('EVENTS second', await tap('EVENTS'), 'ms; errors', errors.length, errors[0] ?? '');
await browser.close();
process.exit(0);
