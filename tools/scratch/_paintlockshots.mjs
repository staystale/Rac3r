// _paintlockshots.mjs (scratch) - THE PAINT AND RIMS LOCKS (?paintlock) through the real menus:
// the Saxo at QUALITY 2 (PAINT and RIMS greyed), TRY QUALITY 3 (RIMS open), TRY 5 (PAINT open),
// at 844x390 and 390x844; prints the buttons' state each time.
//   CHECK_PORT=<port> node tools/scratch/_paintlockshots.mjs <outdir>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [OUT = 'shots/paintlock'] = process.argv.slice(2);
const CAR = 'saxo-vtr', SETTLE_MS = 700;
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();

/**
 * Runs the flow at one size.
 * @param {number} width px
 * @param {number} height px
 */
async function runSize(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript((carId) => {
    try {
      const key = 'carsim.profile.v1', saved = JSON.parse(localStorage.getItem(key) || '{}');
      saved.active = carId;
      saved.levels = { [carId]: { quality: 2 } };
      localStorage.setItem(key, JSON.stringify(saved));
    } catch { /* no storage */ }
  }, CAR);
  const tap = async (text, index = 0) => {
    await page.waitForTimeout(SETTLE_MS);
    const button = page.locator('#menu button', { hasText: text }).nth(index);
    await button.waitFor({ state: 'visible', timeout: 30000 });
    await button.tap();
  };
  // the button row in view (portrait scrolls the pane)
  const showPaint = () => page.locator('#menu button', { hasText: 'PAINT' }).first()
    .scrollIntoViewIfNeeded();
  const paintState = () => page.evaluate(() => ['PAINT', 'RIMS'].map((name) => {
    const button = [...document.querySelectorAll('#menu button')]
      .find((each) => each.textContent.startsWith(name));
    return button ? `${button.textContent} (disabled ${button.disabled})` : 'none';
  }).join(' | '));
  await gotoGame(page, server.url + '/?touch=1&menu=1&guide=0&upgradelooks=1&rustgrade=1'
    + '&paintlock=1');
  await page.waitForFunction(() => window.__game.mode === 'menu', null, { polling: 250 });
  await tap('TEST MODE');
  await tap('OVALS');
  await tap('Naffcar');
  await tap('GARAGE');
  await page.waitForTimeout(SETTLE_MS);
  await showPaint();
  console.log(`${width}x${height} QUALITY 2: ${await paintState()}`);
  await page.screenshot({ path: `${OUT}/1-locked-${width}x${height}.png` });
  // QUALITY's panel is the fifth
  for (const [level, name] of [['3', '2-rims-open'], ['5', '3-paint-open']]) {
    await tap('UPGRADE ▸', 4);
    await tap(level);
    await tap('TRY LEVEL ' + level);
    await page.waitForTimeout(SETTLE_MS);
    await showPaint();
    console.log(`${width}x${height} QUALITY ${level}: ${await paintState()}`);
    await page.screenshot({ path: `${OUT}/${name}-${width}x${height}.png` });
  }
  console.log(`${width}x${height} page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  await context.close();
}

try {
  for (const [width, height] of [[844, 390], [390, 844]]) await runSize(width, height);
} finally {
  await browser.close();
  if (server.stop) server.stop();
  else server.child?.kill();
}
