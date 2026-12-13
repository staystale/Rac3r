// _containerroll.mjs - A ROLLED FLATBED AND A LOOSE CONTAINER (scratch; the real game): the Scanyah
// with the container flatbed in the Lab, the trailer thrown into a roll and lying on its side; a
// container then slides at it from 8 m at 9 m/s; 844x390 shots 1.2 s and 4.7 s on, and the deepest overlap (m, separating axis) of the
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
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1${query}`);
  await page.waitForTimeout(1200);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(800);
  await page.evaluate(async (seed) => {
    const game = window.__game, roll = await import('/src/roll.ts'), rollfoot = await import('/src/physics/rollfoot.ts');
    game.launch('lab', 'scanyah-r450', { ai: 0, trailer: 'flatbed-container', weather: { mode: 'dry', season: 2, seed } });
    await new Promise((done) => setTimeout(done, 5000));
    const car = game.car, trailer = car.trailer;
    car.x += 80; car.y += 20;
    await new Promise((done) => setTimeout(done, 2500));
    car.vx = 0; trailer.vx = 0;
    trailer.pinFree = true; trailer.vx = 0; trailer.vy = 9; roll.startRoll(trailer, 1, 8);
    window.__worst = { trailer: 0, tractor: 0 };
    window.__spawn = async () => {
      // the thrown container is cleared; one slides at the lying trailer, long axis square to it
      game.cones.list.length = 0;
      const perp = trailer.heading + Math.PI / 2, mass = 18000;
      game.cones.add({ kind: 'container', mode: 'container', part: true, fromLoad: true, mass, r: 1.3, fade: 1,
        x: trailer.x + Math.cos(perp) * 8, y: trailer.y + Math.sin(perp) * 8, vx: -Math.cos(perp) * 9, vy: -Math.sin(perp) * 9,
        ang: perp, spin: 0 });
      window.__worst = { trailer: 0, tractor: 0 };
    };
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
        // (?rollwall: the rolled trailer's box is its drawn footprint, off its middle: physics/rollfoot.ts)
        const body = (car) => {
          const foot = rollfoot.rolledFoot(car);
          if (!foot) return { x: car.x, y: car.y, ang: car.heading, len: car.spec.len * 0.96, wid: car.spec.wid * 0.96 };
          const off = (foot.high + foot.low) / 2;
          return { x: car.x - Math.sin(car.heading) * off, y: car.y + Math.cos(car.heading) * off, ang: car.heading, len: car.spec.len * 0.96, wid: foot.high - foot.low };
        };
        window.__worst.trailer = Math.max(window.__worst.trailer, overlap(mine, body(trailer)));
        window.__worst.tractor = Math.max(window.__worst.tractor, overlap(mine, body(game.car)));
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, SEED);
  await page.waitForTimeout(7000);
  // (FORCE_SIDE=90|270: laid on that side whatever it came to rest on)
  if (process.env.FORCE_SIDE) await page.evaluate((deg) => { const trailer = window.__game.car.trailer; trailer.roll = { phase: 'side', phi: deg * Math.PI / 180, w: 0, still: 0 }; }, Number(process.env.FORCE_SIDE));
  await page.evaluate(() => window.__spawn());
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/roll-${tag}-a.png` });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `${OUT}/roll-${tag}-b.png` });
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
