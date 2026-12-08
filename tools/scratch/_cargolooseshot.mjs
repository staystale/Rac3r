// _cargolooseshot.mjs - A TRAILER'S LOAD COMING OFF IN THE GAME (scratch; ?cargo ?cargomore ?cargoloose): one
// page per cargo, the Lab, the rig moving at SPEED m/s, the trailer hit hard (a 22 m/s speed change) or thrown
// into a roll; the loose pieces by kind 4 s later, the trailer's mass, two 390x844 shots, and the frame time
// (median, p95) over the 4 s at CPU x1 and x4 (CDP throttling). HOW=hit|roll OUT=<dir>
// node tools/scratch/_cargolooseshot.mjs [cargo,...]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const LEVEL = process.env.LEVEL || 'lab', OUT = process.env.OUT || 'shots/cargoloose', HOW = process.env.HOW || 'hit';
const SPEED = Number(process.env.SPEED || 14), THROTTLE = Number(process.env.THROTTLE || 1);
const IDS = process.argv[2] ? process.argv[2].split(',') : ['flatbed-pallets', 'flatbed-pipes',
  'flatbed-container', 'haulage-logs', 'military-tarp', 'box', 'curtain'];
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const id of IDS) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1`
      + '&cargo=1&cargomore=1&cargospill=1' + (process.env.NOLOOSE ? '' : '&cargoloose=1'));
    await page.waitForTimeout(1200);
    await page.mouse.click(195, 422);
    await page.waitForTimeout(800);
    if (THROTTLE > 1) {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
    }
    await page.evaluate(async ([which, how, speed, level]) => {
      const game = window.__game;
      game.launch(level, 'scanyah-r450', { ai: 0, trailer: which === 'curtain' ? undefined : which, traffic: level === 'highway' ? 1 : undefined,
        weather: { mode: 'dry', season: 2, seed: 4 } });
      await new Promise((done) => setTimeout(done, 6000));
      const car = game.car, trailer = car.trailer;
      if (level === 'lab') { car.x += 80; car.y += 20; }
      await new Promise((done) => setTimeout(done, 2500));
      window.__frames = [];
      let last = performance.now();
      const tick = (now) => { window.__frames.push(now - last); last = now; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      const dmg = await import('/src/damage.ts'), roll = await import('/src/roll.ts');
      if (how === 'hit') { car.vx = speed; trailer.vx = speed; }
      if (how === 'hit') { trailer.pinFree = true; dmg.hit(trailer, speed + 22, 6); trailer.vx = speed * 0.3; }
      else { trailer.pinFree = true; trailer.vx = 0; trailer.vy = 9; roll.startRoll(trailer, 1, 8); }
    }, [id, HOW, SPEED, LEVEL]);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/${HOW}-${id}-1s.png` });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${OUT}/${HOW}-${id}-4s.png` });
    const stats = await page.evaluate(() => {
      const game = window.__game, trailer = game.car.trailer, frames = window.__frames.slice().sort((a, b) => a - b);
      const kinds = {}, roadS = [];
      for (const obj of game.cones.list) if (obj.part) { kinds[obj.kind] = (kinds[obj.kind] || 0) + 1; if (obj._s != null) roadS.push(Math.round(obj._s)); }
      const load = trailer.load || { lost: 0, pieces: [] };
      return { phase: trailer.roll?.phase || null, lost: load.lost, of: load.pieces.length, mass: Math.round(trailer.spec.mass), cg: +trailer.spec.cg.toFixed(2),
        onGround: kinds, roadS: roadS.slice(0, 4), trailerS: Math.round(trailer._hwS ?? -1), wrecks: game.traffic.cars.map((car) => `${car.spec.id} dmg ${car.dmg ? car.dmg.reduce((a, b) => a + b, 0).toFixed(2) : 0} v ${Math.hypot(car.vx, car.vy).toFixed(1)}`),
        p95Ms: +frames[Math.floor(frames.length * 0.95)].toFixed(1) };
    });
    console.log(HOW, id, 'cpu x' + THROTTLE, JSON.stringify(stats), errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
    await page.close();
  }
} finally {
  await browser.close();
  server.stop();
}
