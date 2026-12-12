// _strapwearshot.mjs - A TRANSPORTER AFTER A FEW KNOCKS (scratch; the real game): the Lab, the Scanyah and
// its loaded car transporter, nose up, knocked from behind KNOCKS times at KMH (damage.ts hit, as a car
// hitting its rear), then left to settle; 844x390 screenshot to OUT/<name>.png. Pass the switch in QX.
// QX=&strapwear=1 NAME=on node tools/scratch/_strapwearshot.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'tools/scratch/out/strapwear', NAME = process.env.NAME || 'off';
const KNOCKS = Number(process.env.KNOCKS || 10), KMH = Number(process.env.KMH || 15);
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1`
    + `&cargo=1&cargomore=1&cargoroll=1&cargoloose=1${process.env.QX || ''}`);
  await page.waitForTimeout(1200);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(800);
  const info = await page.evaluate(async ([knocks, kmh, zoom]) => {
    const game = window.__game, loop = await import('/src/game/loop.ts'), dmg = await import('/src/damage.ts');
    game.launch('lab', 'scanyah-r450', { ai: 0, trailer: 'transporter-loaded', weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 6000));
    const car = game.car, trailer = car.trailer;
    car.x += 80; car.y += 20;
    await new Promise((done) => setTimeout(done, 2500));
    const heading = -Math.PI / 2;
    Object.assign(car, { heading, vx: 0, vy: 0, yawRate: 0 });
    const back = Math.hypot(car.x - trailer.x, car.y - trailer.y);
    Object.assign(trailer, { heading, x: car.x - Math.cos(heading) * back, y: car.y - Math.sin(heading) * back, vx: 0, vy: 0, yawRate: 0 });
    game.renderer.debugZoom(zoom);
    const still = { steer: 0, throttle: 0, brake: 1, handbrake: 1 };
    const log = [];
    for (let n = 1; n <= knocks; n++) {
      const dv = kmh / 3.6;
      trailer.vx = Math.cos(heading) * dv; trailer.vy = Math.sin(heading) * dv;
      dmg.hit(trailer, 0, 0, 1 / 120, game.rnd || Math.random);
      trailer.vx = 0; trailer.vy = 0;
      for (let step = 0; step < 60; step++) loop.stepWorld(still);
      log.push(trailer.load.pieces.map((p) => (p.aboard ? p.strap.toFixed(2) : 'off')).join(' '));
    }
    for (let step = 0; step < 360; step++) loop.stepWorld(still);
    return log;
  }, [KNOCKS, KMH, Number(process.env.ZOOM || 0.9)]);
  console.log(NAME, info.join('\n  '));
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/${NAME}.png` });
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
