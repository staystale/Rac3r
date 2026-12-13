// _airandomflow.mjs - THE OWNER'S FLOW, WALKED (scratch, ?aitrailers): the menus (TEST MODE > a type
// > a track > GARAGE > the TRAILER row > SELECT > VS AI > LAUNCH) with the Scanyah (CAR=volvoh-fh460
// for the Volvoh), then what the field is made of and who tows what.
// CHECK_PORT=8176 [AICARS=same] [TRAILER="TIMBER · LOGS"] [EXTRA=&aitrailers=1] node tools/scratch/_airandomflow.mjs [type,...]
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const TYPES = {
  oval: ['OVALS', 'Naffcar'], circuit: ['CIRCUITS', 'Thruston'], f1: ['F1 CIRCUITS', 'Sillystone'],
  world: ['WORLD CIRCUITS', null], rx: ['RALLYCROSS', 'Knobhill'], rally: ['RALLY STAGES', null], test: ['TEST GROUNDS', 'Lab'],
};
const WANT = process.env.TRAILER || 'BOX · FREIGHT', CAR = process.env.CAR || 'scanyah-r450';
const EXTRA = process.env.EXTRA ?? '&aitrailers=1';
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const type of (process.argv[2] || 'oval,circuit').split(',')) {
    const [cat, card] = TYPES[type];
    const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1,
      isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript((car) => {
      if (!sessionStorage.getItem('seeded')) {
        const profile = { active: car };
        
        localStorage.setItem('carsim.profile.v1', JSON.stringify(profile));
        sessionStorage.setItem('seeded', '1');
      }
    }, CAR);
    const texts = () => page.locator('#menu button').allTextContents();
    const click = async (text) => {
      const button = page.locator('#menu button', { hasText: text }).first();
      try { await button.waitFor({ state: 'visible', timeout: 15000 }); } catch (e) {
        console.log('  no button', String(text), 'in', JSON.stringify((await texts()).map((t) => t.replace(/\s+/g, ' ').slice(0, 30)))); throw e; }
      await page.waitForTimeout(700);
      await button.click({ timeout: 8000 });
    };
    await gotoGame(page, `${server.url}/?pc=1&menu=1&guide=0&rules=0&noaudio=1&cargomore=1&cargoloose=1${EXTRA}`);
    await page.waitForTimeout(2500);
    await click('TEST MODE');
    await click(new RegExp(cat));
    if (card) await click(card); else await page.locator('#menu button.card').first().click();
    await page.waitForTimeout(700);
    await click('GARAGE');
    await page.waitForTimeout(800);
    let rowText = '';
    for (let tries = 0; tries < 16; tries++) {
      rowText = await page.locator('#menu button', { hasText: /^TRAILER/ }).first().textContent();
      if (rowText.includes(WANT)) break;
      await click(/^TRAILER/);
      await page.waitForTimeout(500);
    }
    await click(/^SELECT/);
    await click('VS AI');
    if (process.env.AICARS === 'same') await click('AI: YOUR CAR');
    else await click('AI: CLASS CARS');
    await click(/LAUNCH/);
    await page.waitForTimeout(4000);
    const out = await page.evaluate(() => {
      const game = window.__game;
      const id = (car) => String(car.spec.id).split('#')[0];
      return { level: game.level.id, you: id(game.car), yourTrailer: game.car.trailer ? game.car.trailer.spec.cargo || 'curtain' : null,
        yourChoice: game.car.trailerChoice,
        ai: game.ai.map((entry) => `${id(entry.car)}:${entry.car.trailer ? (entry.car.trailer.spec.cargo || 'curtain') : '-'}`) };
    });
    console.log(`${type} [${EXTRA || 'no switch'}] row="${rowText.trim()}" ->`, JSON.stringify(out),
      errors.length ? 'ERRORS ' + errors[0] : 'no page errors');
    await context.close();
  }
} finally {
  await browser.close();
  server.stop?.();
}
