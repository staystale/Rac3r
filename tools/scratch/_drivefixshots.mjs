// _drivefixshots.mjs (scratch) - ?roadversions' DRIVE and GEARBOX rows: the Skode Flabia at
// DRIVETRAIN 7 (below its rally level) in the garage, its DRIVETRAIN upgrade screen with level 8
// picked (FWD -> 4WD, 6-SPEED -> 5-SPEED SEQ), then TRY and the garage again, at 844x390 and
// 390x844; prints the rows' text each time.
//   CHECK_PORT=<port> node tools/scratch/_drivefixshots.mjs <outdir>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [OUT = 'shots/drivefix'] = process.argv.slice(2);
const CAR = 'flabia-r5', SETTLE_MS = 700, MEASURE_MS = 6000;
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
      saved.levels = { [carId]: { drivetrain: 7 } };
      localStorage.setItem(key, JSON.stringify(saved));
    } catch { /* no storage */ }
  }, CAR);
  const tap = async (text, index = 0) => {
    await page.waitForTimeout(SETTLE_MS);
    const button = page.locator('#menu button', { hasText: text }).nth(index);
    await button.waitFor({ state: 'visible', timeout: 30000 });
    await button.tap();
  };
  // the DRIVETRAIN section in view, its text printed
  const showDrivetrain = async (label) => {
    await page.waitForTimeout(MEASURE_MS);
    const text = await page.evaluate(() => {
      const heads = [...document.querySelectorAll('#menu *')]
        .filter((each) => each.children.length === 0 && /^DRIVETRAIN/.test(each.textContent));
      const section = heads[0]?.closest('div:not(:only-child)') || heads[0];
      section?.scrollIntoView({ block: 'center' });
      const drive = [...document.querySelectorAll('#menu span, #menu b, #menu div')]
        .map((each) => each.textContent).filter((text) => /DRIVE|GEARBOX/.test(text));
      return drive.slice(0, 6).join(' | ');
    });
    console.log(`${width}x${height} ${label}: ${text}`);
  };
  await gotoGame(page, server.url + '/?touch=1&menu=1&guide=0&roadversions=1&flabia=1'
    + '&upgradelooks=1');
  await page.waitForFunction(() => window.__game.mode === 'menu', null, { polling: 250 });
  await tap('TEST MODE');
  await tap('OVALS');
  await tap('Naffcar');
  await tap('GARAGE');
  await showDrivetrain('garage, DRIVETRAIN 7');
  await page.screenshot({ path: `${OUT}/1-garage-dt7-${width}x${height}.png` });
  await tap('UPGRADE ▸', 1);
  await page.waitForTimeout(MEASURE_MS);
  await page.screenshot({ path: `${OUT}/2-upgrade-dt8-${width}x${height}.png` });
  await tap('TRY LEVEL 8');
  await showDrivetrain('garage, DRIVETRAIN 8');
  await page.screenshot({ path: `${OUT}/3-garage-dt8-${width}x${height}.png` });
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
