// _cargoreal.mjs - THE REAL PLAYER FLOW (scratch): the menus (TEST MODE > TEST GROUNDS > the Lab > GARAGE >
// the TRAILER row > SELECT > LAUNCH), the Scanyah with the chosen trailer, then DRIVEN BY KEYS: W held, then A held
// (a hard turn at speed) to roll it, or W held straight into the edge for a hit; every 250 ms the trailer's load
// state is logged and a strip of frames is shot from the first roll. MODE=roll|hit, OUT=<dir>
// node tools/scratch/_cargoreal.mjs <row names, comma>   e.g. "TIMBER · LOGS,FLATBED · PALLETS"
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'shots/cargoreal', MODE = process.env.MODE || 'roll';
const WANT = (process.argv[2] || 'TIMBER · LOGS').split(',');
const LEVEL_TAP = process.env.LEVEL_TAP || 'OG Lab';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const want of WANT) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem('carsim.profile.v1', JSON.stringify({ active: 'scanyah-r450', lastLevel: 'lab' }));
        sessionStorage.setItem('seeded', '1');
      }
    });
    const click = async (text) => {
      const button = page.locator('#menu button', { hasText: text }).first();
      await button.waitFor({ state: 'visible', timeout: 30000 });
      await page.waitForTimeout(900);
      await button.click({ timeout: 8000 });
    };
    await gotoGame(page, `${server.url}/?pc=1&menu=1&guide=0&rules=0&noaudio=1&trailer=1&cargo=1`
      + '&cargomore=1&cargospill=1&cargoroll=1&truckdebris=1&rollsound=1&cargoloose=1&dev=1');
    await page.waitForTimeout(3000);
    await click('TEST MODE');
    await click(/^TEST GROUNDS/);
    await click(LEVEL_TAP);
    await click('GARAGE');
    await page.waitForTimeout(800);
    let rowText = '';
    for (let tries = 0; tries < 16; tries++) {
      rowText = await page.locator('#menu button', { hasText: /^TRAILER/ }).first().textContent();
      if (rowText.includes(want)) break;
      await click(/^TRAILER/);
      await page.waitForTimeout(1200);
    }
    await click(/^SELECT/);
    await click('LAUNCH');
    await page.waitForTimeout(4000);
    const state = () => page.evaluate(() => {
      const game = window.__game, car = game.car, trailer = car.trailer, load = trailer && trailer.load;
      return { v: +Math.hypot(car.vx, car.vy).toFixed(1), cab: car.roll ? car.roll.phase : null,
        trl: trailer && trailer.roll ? trailer.roll.phase : null, cargo: trailer && trailer.spec.cargo,
        hasLoad: !!load, strap: load ? +load.strap.toFixed(2) : null,
        aboard: load ? load.pieces.filter((p) => p.aboard).length : null, of: load ? load.pieces.length : null,
        wear: load ? load.wear : null, tilt: trailer && trailer.roll ? +trailer.roll.phi.toFixed(2) : 0,
        parts: game.cones.list.filter((o) => o.part).length, cars: game.traffic.cars.length };
    });
    const first = await state();
    console.log(want, '| row:', rowText.trim(), '| after LAUNCH:', JSON.stringify(first));
    await page.mouse.click(195, 300);
    await page.keyboard.down('w');
    const log = [];
    let rolledAt = null, shots = 0;
    for (let step = 0; step < 220; step++) {
      await page.waitForTimeout(250);
      if (MODE === 'roll' && step === Number(process.env.RAMP || 44)) await page.keyboard.down('a');
      const now = await state();
      if (step % 4 === 0 || (rolledAt !== null && step % 2 === 0)) log.push({ t: step / 4, ...now });
      if (MODE === 'roll' && !rolledAt && ['rolling', 'side', 'roof'].includes(now.trl || now.cab)) rolledAt = step;
      if (rolledAt !== null && shots < 5 && step >= rolledAt && (step - rolledAt) % 3 === 0) {
        await page.screenshot({ path: `${OUT}/${MODE}-${first.cargo}-f${shots}.png` });
        shots++;
      }
      if (rolledAt !== null && step - rolledAt > 24) break;
      if (MODE === 'hit' && now.aboard !== null && now.aboard < now.of) break;
    }
    await page.keyboard.up('w'); await page.keyboard.up('a');
    for (const row of log.filter((r, i) => i % 3 === 0 || r.trl || r.cab).slice(0, 14)) console.log('  ', JSON.stringify(row));
    console.log('  rolledAt step', rolledAt, 'final', JSON.stringify(await state()), errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}
