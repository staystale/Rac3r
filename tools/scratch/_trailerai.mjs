// _trailerai.mjs - AI AND TRAFFIC CARS AGAINST A STOPPED RIG IN THE REAL GAME (scratch): the page's
// own game (?cargo=1&cargomore=1), the Scanyah with a tanker jackknifed ACROSS the road and stopped,
// the AI field or the highway's traffic driven at it by the game's own stepWorld for 60 s; every
// other car whose centre enters the trailer's box (0.4 m in from each edge) is logged, and a shot is taken.
// node tools/scratch/_trailerai.mjs <level> <seed> [choice] [state: jack|side|upright] [ai] [traffic]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [LEVEL = 'thruston', SEED = '1', CHOICE = 'tanker-fuel', STATE = 'jack', AI = '6',
  TRAFFIC = '0'] = process.argv.slice(2);
const OUT = process.env.OUT || 'shots/trailerai';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => { if (/AI cars/.test(msg.text())) console.log(msg.text()); });
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1`
    + `&cargomore=1&cargospill=1&seed=${SEED}`);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(1200);
  await page.evaluate(async ([level, choice, state, ai, traffic]) => {
    const game = window.__game;
    const lab = await import('/src/lab.ts');
    game.launch(level, 'scanyah-r450', { ai: +ai, rx: true, diff: 2, laps: 3, trailer: choice,
      traffic: +traffic, weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 9000));
    const car = game.car, trailer = car.trailer;
    const ahead = 140, sub = lab.LEVEL.subtrack;
    let px = car.x + Math.cos(car.heading) * ahead, py = car.y + Math.sin(car.heading) * ahead;
    let rot = car.heading;
    if (sub) {
      const q = lab.querySubtrack(sub, car.x, car.y);
      const p = lab.onTrack(sub, (q.trackDist + ahead) % sub.totalDist, 0, {});
      px = p.x; py = p.y; rot = p.rot;
    }
    const jack = state === 'jack' ? 85 * Math.PI / 180 : 0;
    // (the whole rig turned across the road: tractor and trailer in line, at 85 deg to it)
    rot += jack;
    Object.assign(car, { x: px, y: py, heading: rot, vx: 0, vy: 0, yawRate: 0 });
    const th = rot;
    const pinX = px - Math.cos(rot) * 1.97, pinY = py - Math.sin(rot) * 1.97;
    Object.assign(trailer, { heading: th, x: pinX - Math.cos(th) * trailer.spec.len * 0.3,
      y: pinY - Math.sin(th) * trailer.spec.len * 0.3, vx: 0, vy: 0, yawRate: 0 });
    if (state === 'side') trailer.roll = { phase: 'side', phi: Math.PI / 2, w: 0, still: 0 };
    window.__cw = await import('/src/world/crossinggeo.ts');
    window.__seen = new Map();
    window.__tick = 0;
    window.__near = Infinity;
    console.log('AI cars', game.ai.length, 'traffic', game.traffic.cars.length);
  }, [LEVEL, CHOICE, STATE, AI, TRAFFIC]);
  let shotTaken = false, result = null;
  for (let chunk = 0; chunk < 12; chunk++) {
    result = await page.evaluate(async () => {
      const game = window.__game;
      const loop = await import('/src/game/loop.ts');
      const car = game.car, trailer = car.trailer;
      const others = () => [...game.ai.map((entry) => entry.car), ...game.traffic.cars];
      const idle = { steer: 0, throttle: 0, brake: 1, handbrake: 1 };
      for (let n = 0; n < 600; n++, window.__tick++) {
        Object.assign(car, { vx: 0, vy: 0, yawRate: 0 });
        loop.stepWorld(idle);
        const ch = Math.cos(trailer.heading), sh = Math.sin(trailer.heading);
        const list = others();
        list.forEach((other, index) => {
          const dx = other.x - trailer.x, dy = other.y - trailer.y;
          window.__near = Math.min(window.__near, Math.hypot(dx, dy));
          const along = dx * ch + dy * sh, across = -dx * sh + dy * ch;
          if (Math.abs(along) < trailer.spec.len / 2 - 0.4
            && Math.abs(across) < trailer.spec.wid / 2 - 0.4) {
            const key = String(other.spec.id) + '@' + index;
            const row = window.__seen.get(key)
              || { first: window.__tick / 120, ticks: 0, speed: Math.hypot(other.vx, other.vy) };
            row.ticks++;
            if (!row.dbg) {
              const { sameLevel } = window.__cw;
              row.dbg = { sameLevel: sameLevel(trailer, other), tz: trailer.z, oz: other.z,
                tcross: trailer.crossing, ocross: other.crossing, tlen: trailer.spec.len,
                tmass: trailer.spec.mass, omass: other.spec.mass, olen: other.spec.len,
                kind: Object.keys(other).filter((n) => /ghost|solid|phantom|nocontact|kinem/i.test(n)) };
            }
            window.__seen.set(key, row);
          }
        });
      }
      const list = others();
      return { cars: list.length, tick: window.__tick, near: window.__near,
        close: list.some((o) => Math.hypot(o.x - trailer.x, o.y - trailer.y) < 22),
        inside: [...window.__seen.entries()],
        trailer: { x: trailer.x, y: trailer.y, h: trailer.heading, roll: trailer.roll?.phase || null,
          z: trailer.z ?? null } };
    });
    if (result.close && !shotTaken) {
      await page.waitForTimeout(150);
          shotTaken = true;
    }
  }
  await page.screenshot({ path: `${OUT}/${LEVEL}-${STATE}-seed${SEED}.png` });
  console.log(LEVEL, STATE, 'seed', SEED, 'others', result.cars, 'closest', result.near.toFixed(1), 'm, shot', shotTaken, 'inside the box:',
    result.inside.length ? JSON.stringify(result.inside) : 'none', '| trailer', JSON.stringify(result.trailer),
    errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
