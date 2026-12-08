// _resetload.mjs - RESET / RESTART PUT THE LOAD BACK (scratch; ?cargoloose): the real flow (menus > GARAGE > TRAILER row >
// LAUNCH), W then A held to roll the rig and lose the load, then key r (RESET) or key R (RESTART), and the trailer
// is read before / after: pieces aboard, strap, wear, damage, litres, roll phase, the spec's cargo (bare or loaded),
// the pieces and cars lying about that came from it (fromLoad), the car's own pose. MODE=reset|restart, OUT=<dir>
// node tools/scratch/_resetload.mjs "TRANSPORTER,FLATBED · PALLETS"
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const MODE = process.env.MODE || 'reset', OUT = process.env.OUT || 'shots/resetload';
const WANT = (process.argv[2] || 'FLATBED · PALLETS').split(',');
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
      + '&cargomore=1&cargospill=1&cargoroll=1&truckdebris=1&cargoloose=1&dev=1');
    await page.waitForTimeout(3000);
    await click('TEST MODE'); await click(/^TEST GROUNDS/); await click('OG Lab'); await click('GARAGE');
    await page.waitForTimeout(800);
    for (let tries = 0; tries < 16; tries++) {
      const rowText = await page.locator('#menu button', { hasText: /^TRAILER/ }).first().textContent();
      if (rowText.includes(want)) break;
      await click(/^TRAILER/); await page.waitForTimeout(1200);
    }
    await click(/^SELECT/); await click('LAUNCH');
    await page.waitForTimeout(4000);
    const state = () => page.evaluate(() => {
      const game = window.__game, car = game.car, trailer = car.trailer, load = trailer && trailer.load;
      return { cargo: trailer && trailer.spec.cargo, hitched: !!trailer && !trailer.pinFree,
        aboard: load ? load.pieces.filter((p) => p.aboard).length : null, of: load ? load.pieces.length : null,
        strap: load ? +load.strap.toFixed(2) : null, damage: load ? +load.damage.toFixed(2) : null,
        wear: load ? Object.values(load.wear).map((n) => +n.toFixed(2)) : null, mass: trailer && Math.round(trailer.spec.mass),
        litres: trailer && trailer.litres, roll: trailer && trailer.roll ? trailer.roll.phase : null,
        cabRoll: car.roll ? car.roll.phase : null, bill: trailer && trailer.dmgBill,
        lying: game.cones.list.filter((o) => o.fromLoad).length,
        loadCars: game.traffic.cars.filter((c) => c.fromLoad).length, x: Math.round(car.x), y: Math.round(car.y) };
    });
    console.log(want, 'start     ', JSON.stringify(await state()));
    await page.mouse.click(195, 300);
    await page.keyboard.down('w');
    let lost = null;
    for (let step = 0; step < 200; step++) {
      await page.waitForTimeout(250);
      if (step === 44) await page.keyboard.down('a');
      const now = await state();
      if (now.aboard !== null && now.aboard === 0 || (now.cabRoll && now.aboard < now.of)) { lost = now; if (now.aboard === 0) break; }
    }
    await page.keyboard.up('w'); await page.keyboard.up('a');
    await page.waitForTimeout(2500);
    console.log(want, 'lost load ', JSON.stringify(await state()));
    await page.screenshot({ path: `${OUT}/${MODE}-${want.replace(/\W+/g, '')}-before.png` });
    await page.keyboard.press(MODE === 'restart' ? 'Shift+R' : 'r');
    await page.waitForTimeout(3500);
    console.log(want, MODE.padEnd(10), JSON.stringify(await state()));
    await page.screenshot({ path: `${OUT}/${MODE}-${want.replace(/\W+/g, '')}-after.png` });
    console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}
