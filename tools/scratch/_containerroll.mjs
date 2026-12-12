// _containerroll.mjs - A ROLLED FLATBED AND ITS CONTAINER (scratch; the real game, ?cargoloose): the
// Scanyah with the container flatbed in the Lab at SPEED m/s, the trailer thrown into a roll; the
// scene after SECONDS s in a 844x390 shot, and the deepest overlap (m, separating axis) of the
// container's 12.19 x 2.44 m box with the trailer's and the tractor's boxes.
// OUT=<dir> node tools/scratch/_containerroll.mjs "&loosesolid=1" <tag> [seed]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const query = process.argv[2] || '', tag = process.argv[3] || 'off', SEED = Number(process.argv[4] || 1);
const OUT = process.env.OUT || 'shots';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1&cargomore=1&cargoloose=1${query}`);
  await page.waitForTimeout(1200);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(800);
  await page.evaluate(async (seed) => {
    const game = window.__game, roll = await import('/src/roll.ts');
    game.launch('lab', 'scanyah-r450', { ai: 0, trailer: 'flatbed-container', weather: { mode: 'dry', season: 2, seed } });
    await new Promise((done) => setTimeout(done, 5000));
    const car = game.car, trailer = car.trailer;
    car.x += 80; car.y += 20;
    await new Promise((done) => setTimeout(done, 2500));
    car.vx = 14; trailer.vx = 14;
    trailer.pinFree = true; trailer.vx = 0; trailer.vy = 9; roll.startRoll(trailer, 1, 8);
    window.__worst = { trailer: 0, tractor: 0 };
    const overlap = (box, other) => {
      const ah = box.len / 2, aw = box.wid / 2, bh = other.len / 2, bw = other.wid / 2;
      const ac = Math.cos(box.ang), as = Math.sin(box.ang), bc = Math.cos(other.ang), bs = Math.sin(other.ang);
      const dx = other.x - box.x, dy = other.y - box.y;
      let best = Infinity;
      for (const [ax, ay] of [[ac, as], [-as, ac], [bc, bs], [-bs, bc]]) {
        const ra = ah * Math.abs(ac * ax + as * ay) + aw * Math.abs(-as * ax + ac * ay);
        const rb = bh * Math.abs(bc * ax + bs * ay) + bw * Math.abs(-bs * ax + bc * ay);
        const depth = ra + rb - Math.abs(dx * ax + dy * ay);
        if (depth <= 0) return 0;
        best = Math.min(best, depth);
      }
      return best;
    };
    const tick = () => {
      const box = game.cones.list.find((obj) => obj.kind === 'container');
      if (box) {
        const mine = { x: box.x, y: box.y, ang: box.ang, len: 12.19, wid: 2.44 };
        const body = (car) => ({ x: car.x, y: car.y, ang: car.heading, len: car.spec.len * 0.96, wid: car.spec.wid * 0.96 });
        window.__worst.trailer = Math.max(window.__worst.trailer, overlap(mine, body(trailer)));
        window.__worst.tractor = Math.max(window.__worst.tractor, overlap(mine, body(game.car)));
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, SEED);
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `${OUT}/roll-${tag}-3s.png` });
  await page.waitForTimeout(5000);
  await page.screenshot({ path: `${OUT}/roll-${tag}-8s.png` });
  const stats = await page.evaluate(() => {
    const game = window.__game, trailer = game.car.trailer, box = game.cones.list.find((obj) => obj.kind === 'container');
    return { phase: trailer.roll?.phase || null, trailer: [+trailer.x.toFixed(1), +trailer.y.toFixed(1), +trailer.heading.toFixed(2)],
      container: box ? [+box.x.toFixed(1), +box.y.toFixed(1), +box.ang.toFixed(2), +Math.hypot(box.vx, box.vy).toFixed(2)] : null,
      worstOverlapM: { trailer: +window.__worst.trailer.toFixed(2), tractor: +window.__worst.tractor.toFixed(2) } };
  });
  console.log(tag, JSON.stringify(stats), errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
