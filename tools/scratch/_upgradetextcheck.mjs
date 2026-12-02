// _upgradetextcheck.mjs (scratch) - THE UPGRADE SCREENS' TEXT FIT (CLAUDE.md: text checked at
// several sizes): every stat's upgrade screen for a road version (?roadversions: the Skode Flabia
// at DRIVETRAIN 7, so its DRIVETRAIN screen shows FWD -> 4WD and the gearbox at level 8) and an
// everyday car (the Saxo VTR), at five phone sizes. In the NOW / LV n / GAIN table each cell must
// show all its text (no overflow past its box) and stay inside the pane. Prints every fault (none:
// OK) and photographs each DRIVETRAIN screen.
//   CHECK_PORT=<port> node tools/scratch/_upgradetextcheck.mjs <outdir>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [OUT = 'shots/upgradetext'] = process.argv.slice(2);
const SIZES = [[844, 390], [390, 844], [360, 640], [640, 360], [412, 915]];
const CARS = ['flabia-r5', 'saxo-vtr'], SETTLE_MS = 700, MEASURE_MS = 5000;
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
let faults = 0;

/**
 * The table's faults on the open upgrade screen: cells whose text overflows them, or that leave
 * the pane.
 * @param {object} page the page
 * @returns {Promise<string[]>} the faults
 */
function tableFaults(page) {
  return page.evaluate(() => {
    const pane = document.querySelector('#menu .pane');
    const table = document.querySelector('#menu .picker');
    if (!pane || !table) return ['no table'];
    const edge = pane.getBoundingClientRect(), out = [];
    for (const cell of table.children) {
      const box = cell.getBoundingClientRect(), text = cell.textContent.trim();
      if (!text) continue;
      if (cell.scrollWidth > cell.clientWidth + 1) out.push(`"${text}" overflows its cell`);
      const isOut = box.right > edge.right + 1 || box.left < edge.left - 1;
      if (isOut) out.push(`"${text}" leaves the pane`);
    }
    return out;
  });
}

/**
 * Checks every stat's screen for one car at one size.
 * @param {number} width px
 * @param {number} height px
 * @param {string} carId the car
 */
async function checkCar(width, height, carId) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript((car) => {
    try {
      const key = 'carsim.profile.v1', saved = JSON.parse(localStorage.getItem(key) || '{}');
      saved.active = car;
      saved.levels = { [car]: { drivetrain: 7 } };
      localStorage.setItem(key, JSON.stringify(saved));
    } catch { /* no storage */ }
  }, carId);
  const tap = async (text, index = 0) => {
    await page.waitForTimeout(SETTLE_MS);
    const button = page.locator('#menu button', { hasText: text }).nth(index);
    await button.waitFor({ state: 'visible', timeout: 30000 });
    await button.tap();
  };
  await gotoGame(page, server.url + '/?touch=1&menu=1&guide=0&roadversions=1&flabia=1'
    + '&upgradelooks=1&upgradeprice=1');
  await page.waitForFunction(() => window.__game.mode === 'menu', null, { polling: 250 });
  await tap('TEST MODE');
  await tap('OVALS');
  await tap('Naffcar');
  await tap('GARAGE');
  for (const [index, stat] of ['engine', 'drivetrain', 'suspension', 'body', 'quality'].entries()) {
    await tap('UPGRADE ▸', index);
    await page.waitForTimeout(MEASURE_MS);
    const found = await tableFaults(page);
    faults += found.length;
    console.log(`${width}x${height} ${carId} ${stat}: ${found.length ? found.join('; ') : 'OK'}`);
    if (stat === 'drivetrain') {
      await page.screenshot({ path: `${OUT}/${carId}-drivetrain-${width}x${height}.png` });
    }
    await tap('GARAGE');
  }
  if (errors.length) console.log(`${width}x${height} ${carId} page errors: ${errors.join(' | ')}`);
  await context.close();
}

try {
  for (const [width, height] of SIZES) {
    for (const carId of CARS) await checkCar(width, height, carId);
  }
  console.log(faults ? `FAULTS: ${faults}` : 'text fit: OK at every size');
} finally {
  await browser.close();
  if (server.stop) server.stop();
  else server.child?.kill();
}
