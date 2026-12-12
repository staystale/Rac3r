// _staleflow.mjs - TWO RACES THROUGH THE REAL MENUS, the second with another TRAILER pick (scratch; a stale
// choice would show in the second read). Derived from _cargomenu.mjs. THE GARAGE'S TRAILER CHOICE IN A RACE, through the real menus (scratch): TEST MODE
// -> TEST GROUNDS -> the Lab -> GARAGE -> the TRAILER row tapped to each choice -> SELECT -> LAUNCH,
// then the rig photographed in the Lab and its trailer's cargo read back. ?cargo=1&cargomore=1.
// node tools/scratch/_cargomenu.mjs <dir> [choice,...] (the row's name, e.g. "FLATBED · CONTAINER")
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = process.argv[2] || 'shots/cargomenu';
const WANT = (process.argv[3] || 'BOX · FREIGHT,TANKER · FUEL').split(',');
const TRACTOR = process.env.TRACTOR || 'scanyah-r450';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  {
    const context = await browser.newContext({ viewport: { width: 844, height: 390 },
      deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript((tractor) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem('carsim.profile.v1', JSON.stringify({ active: tractor, lastLevel: 'lab' }));
        sessionStorage.setItem('seeded', '1');
      }
    }, TRACTOR);
    const tap = async (text) => {
      const button = page.locator('#menu button', { hasText: text }).first();
      await button.waitFor({ state: 'visible', timeout: 30000 });
      await page.waitForTimeout(900);
      await button.tap({ timeout: 8000 });
    };
    await gotoGame(page, `${server.url}/?touch=1&menu=1&guide=0&rules=0&noaudio=1&trailer=1`
      + '&cargo=1&cargomore=1&cargospill=1');
    await page.waitForTimeout(3000);
    await tap('TEST MODE');
    await tap(/^TEST GROUNDS/);
    await tap('OG Lab');
    for (const [round, want] of WANT.entries()) {
      await tap('GARAGE');
      await page.waitForTimeout(800);
      let rowText = '';
      for (let tries = 0; tries < 16; tries++) {
        rowText = await page.locator('#menu button', { hasText: /^TRAILER/ }).first().textContent();
        if (rowText.includes(want)) break;
        await tap(/^TRAILER/);
        await page.waitForTimeout(1200);
      }
      await tap(/^SELECT/);
      await tap('LAUNCH');
      await page.waitForTimeout(3500);
      const read = await page.evaluate(() => {
        const car = window.__game.car, trailer = car.trailer;
        return { choice: car.trailerChoice, towing: !!trailer, cargo: trailer && trailer.spec.cargo,
          kg: trailer && trailer.spec.mass, pieces: trailer && trailer.load ? trailer.load.pieces.length : null };
      });
      console.log('round', round, want, '| row:', rowText.trim(), '| in the race:', JSON.stringify(read));
      if (round + 1 < WANT.length) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(800);
        await tap('MAIN MENU');
        await page.waitForTimeout(1500);
        await tap('TEST MODE');
        await tap(/^TEST GROUNDS/);
        await tap('OG Lab');
      }
    }
    console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}
