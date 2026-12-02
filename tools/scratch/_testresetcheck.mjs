// _testresetcheck.mjs (scratch) - ?testreset through the real menus: TRY ENGINE 8 on the Saxo,
// LAUNCH, read the car's power, RESTART (kept), then MAIN MENU from the pause (every car - the M3's
// BODY 5 too - stock again), with a
// photo of each step at 844x390 and 390x844. SWITCH=0 runs the same with the switch off.
//   CHECK_PORT=<port> node tools/scratch/_testresetcheck.mjs <outdir>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [OUT = 'shots/testreset'] = process.argv.slice(2);
const SWITCH = process.env.SWITCH !== '0', CAR = 'saxo-vtr';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
const SETTLE_MS = 700, MEASURE_MS = 4000, DRIVE_MS = 3000;

/**
 * Runs the flow at one size and prints what the car and the profile hold at each step.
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
      // (another car upgraded too: leaving clears every car's levels)
      saved.levels = { 'em3-e46': { body: 5 } };
      localStorage.setItem(key, JSON.stringify(saved));
    } catch { /* no storage */ }
  }, CAR);
  const tap = async (text) => {
    await page.waitForTimeout(SETTLE_MS);
    const button = page.locator('#menu button', { hasText: text }).first();
    await button.waitFor({ state: 'visible', timeout: 30000 });
    await button.tap();
  };
  const shot = async (name) => {
    await page.waitForTimeout(SETTLE_MS);
    await page.screenshot({ path: `${OUT}/${name}-${width}x${height}.png` });
  };
  const state = (step) => page.evaluate((label) => {
    const game = window.__game;
    const stored = JSON.parse(localStorage.getItem('carsim.profile.v1') || '{}');
    return `${label}: mode ${game.mode}, car ${game.car.spec.id}, power x`
      + `${Number(game.car.mods.power).toFixed(3)}, saved ${JSON.stringify(stored.levels || {})}`
      + `, menu ${JSON.stringify(game.menu.profile.levels || {})}`;
  }, step);
  const query = SWITCH ? '&testreset=1' : '';
  await gotoGame(page, server.url + '/?touch=1&menu=1&guide=0&rules=0' + query);
  await page.waitForFunction(() => window.__game.mode === 'menu', null, { polling: 250 });
  await tap('TEST MODE');
  await tap('OVALS');
  await tap('Naffcar');
  await tap('GARAGE');
  await tap('UPGRADE ▸');
  await tap('8');
  await page.waitForTimeout(MEASURE_MS);
  await shot('1-try8');
  await tap('TRY LEVEL 8');
  await shot('2-garage-tried');
  await tap('◀ BACK');
  await tap('LAUNCH');
  await page.waitForFunction(() => window.__game.mode === 'session', null, { polling: 250 });
  await page.waitForTimeout(DRIVE_MS);
  console.log(`${width}x${height} ` + await state('launched'));
  await page.evaluate(() => window.__game.restart());
  await page.waitForTimeout(DRIVE_MS);
  console.log(`${width}x${height} ` + await state('restarted'));
  await shot('3-restarted');
  await page.keyboard.press('Escape');
  await tap('MAIN MENU');
  await page.waitForFunction(() => window.__game.mode === 'menu', null, { polling: 250 });
  console.log(`${width}x${height} ` + await state('left'));
  await tap('TEST MODE');
  await tap('OVALS');
  await tap('Naffcar');
  await tap('GARAGE');
  await tap('UPGRADE ▸');
  await page.waitForTimeout(MEASURE_MS);
  await shot('4-engine-after');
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
