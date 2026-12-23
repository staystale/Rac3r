// _gm4pick.mjs - ?hwtraffic: the TEST highway setup's TRAFFIC MIX and TRAFFIC DRIVING pickers,
// both sizes: shots of the setup, the buttons stepped, and the launch carries the choice.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./gm4-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + extra);
  if (!ok) bad++; };
try {
  for (const [WIDTH, HEIGHT] of [[390, 844], [844, 390]]) {
    const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
      isMobile: true, hasTouch: true });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(`${server.url}/?touch=1&menu=1&guide=0&hwtraffic=1&loadscreen=0&noaudio=1`);
    await page.waitForSelector('#menu button', { timeout: 300000 });
    await page.waitForTimeout(1500);
    const tap = async (text) => {
      console.log(`${WIDTH}x${HEIGHT} tap ${text}`);
      await page.locator('#menu button', { hasText: text }).first().click();
      await page.waitForTimeout(900);
    };
    await tap('TEST MODE');
    console.log('buttons: ' + (await page.locator('#menu button').allTextContents()).join(' | '));
    await tap('ENDLESS ROADS');
    console.log('buttons: ' + (await page.locator('#menu button').allTextContents()).join(' | '));
    await page.locator('#menu button.card').first().click();
    await page.waitForTimeout(1200);
    console.log('buttons: ' + (await page.locator('#menu button').allTextContents()).join(' | '));
    if (!(await page.locator('#menu button', { hasText: 'TRAFFIC MIX' }).count())) {
      await page.locator('#menu button.card').first().click();
      await page.waitForTimeout(1200);
    }
    const rows = await page.locator('#menu button', { hasText: 'TRAFFIC ' }).allTextContents();
    console.log('rows: ' + rows.join(' | '));
    check(`${WIDTH}x${HEIGHT} the two pickers are there`, rows.some((r) => r.startsWith('TRAFFIC MIX'))
      && rows.some((r) => r.startsWith('TRAFFIC DRIVING')));
    await page.locator('#menu button', { hasText: 'TRAFFIC MIX' }).evaluate((el) => el.scrollIntoView(
      { block: 'center' }));
    await page.screenshot({ path: `${OUT}pick-start-${WIDTH}x${HEIGHT}.png` });
    for (let step = 0; step < 3; step++) await tap('TRAFFIC MIX');
    for (let step = 0; step < 4; step++) await tap('TRAFFIC DRIVING');
    const after = await page.locator('#menu button', { hasText: 'TRAFFIC ' }).allTextContents();
    console.log('after: ' + after.join(' | '));
    check(`${WIDTH}x${HEIGHT} the buttons step`, after.join('|').includes('MORE BUSES')
      && after.join('|').includes('DRIFTING'));
    await page.screenshot({ path: `${OUT}pick-set-${WIDTH}x${HEIGHT}.png` });
    await page.locator('#menu button.go, #menu button', { hasText: 'LAUNCH' }).first().click();
    await page.waitForFunction("window.__game.level && window.__game.level.endless", null,
      { timeout: 300000 });
    await page.waitForTimeout(4000);
    const style = await page.evaluate(async () => (await import('/src/game/state.ts')).shared.trafficStyle ?? null);
    console.log('trafficStyle in the session: ' + style);
    check(`${WIDTH}x${HEIGHT} the launch carries the choice`, style === 'Mbus+Ddrift');
    check(`${WIDTH}x${HEIGHT} no page errors`, errors.length === 0, ' ' + errors.join(' | '));
    await context.close();
  }
} catch (err) {
  console.log('FAIL script error: ' + err);
  bad++;
}
console.log(bad ? `FAILED ${bad}` : 'ALL OK');
await browser.close();
server.close?.();
process.exit(bad ? 1 : 0);
