// _palletstrip.mjs - A ROLLED FLATBED SPILLING ITS LOAD (TRAILER=flatbed-pallets|haulage-logs|
// flatbed-container|flatbed-pipes), 8 frames framed on the trailer, with the pieces aboard (= drawn
// on the deck) and on the ground each frame, and a loose container's size and mass
// (scratch): the tractor is held 10 m behind the trailer each physics step so the camera shows it.
// W=390 H=844 OUT=<dir> node tools/scratch/_palletstrip.mjs   (then _stripmake.mjs <dir> <png> W H)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const W = Number(process.env.W || 844), H = Number(process.env.H || 390);
const OUT = process.env.OUT || 'shots/p/roll';
const TRAILER = process.env.TRAILER || 'flatbed-pallets';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1`
    + '&cargo=1&cargomore=1&cargospill=1&cargoloose=1&cargoroll=1');
  await page.waitForTimeout(1200);
  await page.mouse.click(W / 2, H / 2);
  await page.evaluate(async (which) => {
    const game = window.__game;
    game.launch('highway', 'scanyah-r450', { ai: 0, trailer: which, traffic: 0,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 6000));
    const roll = await import('/src/roll.ts');
    const car = game.car, trailer = car.trailer;
    car.vx = 28 * Math.cos(car.heading); car.vy = 28 * Math.sin(car.heading);
    trailer.vx = car.vx; trailer.vy = car.vy;
    game.input.update = () => ({ steer: 0, throttle: 0.5, brake: 0, handbrake: false, reverse: 0,
      shiftUp: false, shiftDown: false });
    let step = 0, zValue = trailer.zF;
    Object.defineProperty(trailer, 'zF', { get: () => zValue, set: (value) => {
      zValue = value; step++;
      if (step > 60) {
        car.x = trailer.x - Math.cos(car.heading) * 10; car.y = trailer.y - Math.sin(car.heading) * 10;
        car.vx = 0; car.vy = 0;
        if (trailer.towedBy) { trailer.towedBy.x = car.x; trailer.towedBy.y = car.y; }
      }
      if (step === 60) {
        trailer.pinFree = true;
        trailer.vx += -Math.sin(trailer.heading) * 10; trailer.vy += Math.cos(trailer.heading) * 10;
        roll.startRoll(trailer, -1, 10);
      }
    }, configurable: true });
    window.__step = () => step;
  }, TRAILER);
  while ((await page.evaluate(() => window.__step())) < 75) await page.waitForTimeout(30);
  for (let frame = 0; frame < 8; frame++) {
    await page.screenshot({ path: `${OUT}/f${frame}.png` });
    console.log(frame, JSON.stringify(await page.evaluate(() => {
      const game = window.__game, load = game.car.trailer.load;
      const ground = game.cones.list.filter((obj) => obj.fromLoad);
      const box = ground.find((obj) => obj.kind === 'container');
      return { step: window.__step(), aboardDrawn: load.pieces.filter((piece) => piece.aboard).length,
        ofTotal: load.pieces.length, onGround: ground.length,
        container: box ? { mass: box.mass, r: box.r } : null };
    })));
    await page.waitForTimeout(350);
  }
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally { await browser.close(); server.stop(); }
