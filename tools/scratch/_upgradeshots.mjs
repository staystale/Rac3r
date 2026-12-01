// _upgradeshots.mjs (scratch) - THE UPGRADE SCREENS (?upgrades) at 844x390 and 390x844: the
// garage's stat sections (scrolled through), an ENGINE upgrade screen, a level picked, SUSPENSION and
// BODY's screens. The car: the Citrone Saxo VTR with ENGINE 6, SUSPENSION 6 and BODY 5 (its stock
// 4, 4 and 3), seeded in the profile.
//   CHECK_PORT=<port> node tools/scratch/_upgradeshots.mjs <outdir> [carId] [engineLevel]
//   (LEVELS_JSON='{}' seeds the car at its stock levels instead; QUERY='&x=1' adds switches)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [OUT = 'shots/upgradeshots', CAR = 'saxo-vtr', ENGINE = '6'] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
// ms: a tap's settle (a press blinks twice before it acts), a measurement's time to land
const SETTLE_MS = 700, MEASURE_MS = 6000;

/**
 * Photographs one size.
 * @param {number} width px
 * @param {number} height px
 */
async function shootSize(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const seeded = process.env.LEVELS_JSON || null;
  await page.addInitScript(([carId, engine, levelsJson]) => {
    try {
      const key = 'carsim.profile.v1', saved = JSON.parse(localStorage.getItem(key) || '{}');
      saved.active = carId;
      saved.levels = { [carId]: levelsJson ? JSON.parse(levelsJson)
        : { engine: Number(engine), suspension: 6, body: 5 } };
      localStorage.setItem(key, JSON.stringify(saved));
    } catch { /* no storage */ }
  }, [CAR, ENGINE, seeded]);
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
  await gotoGame(page, server.url + '/?touch=1&menu=1&guide=0' + (process.env.QUERY || ''));
  await page.waitForFunction(() => window.__game.mode === 'menu', null, { polling: 250 });
  await tap('TEST MODE');
  await tap('OVALS');
  await tap('Naffcar');
  await tap('GARAGE');
  await page.waitForTimeout(MEASURE_MS);
  await shot('1-garage-top');
  // the pane scrolled down through the sections
  for (const [index, share] of [[2, 0.45], [3, 1]]) {
    await page.evaluate((part) => {
      const pane = document.querySelector('#menu .pane');
      if (pane) pane.scrollTop = (pane.scrollHeight - pane.clientHeight) * part;
    }, share);
    await shot(`${index}-garage-scrolled`);
  }
  await tap('UPGRADE ▸');
  await page.waitForTimeout(MEASURE_MS);
  await shot('4-engine');
  await tap('8');
  await page.waitForTimeout(MEASURE_MS);
  await shot('5-engine-level8');
  // SUSPENSION and BODY: the 3rd and 4th panels' UPGRADE buttons
  for (const [index, name] of [[2, '6-suspension'], [3, '7-body']]) {
    await tap('GARAGE');
    await page.waitForTimeout(SETTLE_MS);
    await page.locator('#menu button', { hasText: 'UPGRADE ▸' }).nth(index).tap();
    await shot(name);
  }
  console.log(`${width}x${height} page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  await context.close();
}

try {
  for (const [width, height] of [[844, 390], [390, 844]]) await shootSize(width, height);
} finally {
  await browser.close();
  if (server.stop) server.stop();
  else server.child?.kill();
}
