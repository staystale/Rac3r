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
// (a button acts after its press blink: the time is the longest gap between frames in the 9 s after)
const tap = (words) => page.evaluate(async (text) => {
  const hit = [...document.querySelectorAll('button')].find((each) => each.offsetParent
    && each.textContent.toUpperCase().trim().startsWith(text));
  if (!hit) return -1;
  let last = performance.now(), most = 0;
  const end = last + 9000;
  hit.click();
  while (last < end) {
    await new Promise((done) => requestAnimationFrame(done));
    const now = performance.now();
    most = Math.max(most, now - last);
    last = now;
  }
  return Math.round(most);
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
const cdp = await page.context().newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
console.log('EVENTS first', await tap('EVENTS'), 'ms');
await page.screenshot({ path: '../_evtap.png' });
console.log('BACK', await tap('◀'), await tap('BACK'), 'ms; EVENTS second', await tap('EVENTS'), 'ms');
console.log('errors', errors.length, errors[0] ?? '');
await browser.close();
process.exit(0);
