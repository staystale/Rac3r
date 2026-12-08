// _longcam.mjs - THE LONG-VEHICLE CAMERA MEASURED (scratch; ?cargo, LONGCAM=1 adds ?longcam=1): the Scanyah with its
// trailer on a level (lab, thruston, highway), driven by KEYS through phases - straight, a tight turn (the trailer
// swings), reversing (Z), a jackknife (fast, then hard lock and brake) - and every frame: is any corner of the rig
// (cab and trailer boxes) outside the view (renderer.viewBounds, with the margin of 0 and of 4%), the
// zoom, the frame time; shots at the end of each phase. VIEW=portrait|landscape, OUT=<dir>
// node tools/scratch/_longcam.mjs <level> [trailer choice]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [LEVEL = 'lab', CHOICE = ''] = process.argv.slice(2);
const LONG = process.env.LONGCAM === '1', VIEW = process.env.VIEW || 'portrait';
const OUT = process.env.OUT || `shots/longcam/${LEVEL}-${VIEW}-${LONG ? 'on' : 'off'}`;
const SIZE = VIEW === 'portrait' ? { width: 390, height: 844 } : { width: 844, height: 390 };
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: SIZE, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1&cargomore=1`
    + `${LONG ? '&longcam=1' : ''}`);
  await page.waitForTimeout(1200);
  await page.mouse.click(SIZE.width / 2, SIZE.height / 2);
  await page.waitForTimeout(800);
  await page.evaluate(async ([level, choice]) => {
    const game = window.__game;
    game.launch(level, 'scanyah-r450', { ai: 0, trailer: choice || undefined, traffic: level === 'highway' ? 1 : undefined,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 7000));
    window.__rows = [];
    window.__phase = 'start';
    const corners = (body) => {
      const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading), hl = body.spec.len / 2, hw = body.spec.wid / 2;
      return [[hl, hw], [hl, -hw], [-hl, hw], [-hl, -hw]].map(([a, b]) => [body.x + cosH * a - sinH * b, body.y + sinH * a + cosH * b]);
    };
    let last = performance.now();
    const tick = (now) => {
      const car = game.car, trailer = car.trailer, rig = [...corners(car), ...(trailer ? corners(trailer) : [])];
      const [x0, y0, x1, y1] = game.renderer.viewBounds, ppm = game.renderer.PPM;
      const out = (margin) => rig.some(([x, y]) => x < x0 + margin * (x1 - x0) || x > x1 - margin * (x1 - x0)
        || y < y0 + margin * (y1 - y0) || y > y1 - margin * (y1 - y0));
      window.__rows.push({ phase: window.__phase, off0: out(0), off4: out(0.04), ppm, ms: now - last,
        v: Math.hypot(car.vx, car.vy) });
      last = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [LEVEL, CHOICE]);
  const phase = async (name, keys, seconds) => {
    await page.evaluate((label) => { window.__phase = label; }, name);
    for (const key of keys) await page.keyboard.down(key);
    await page.waitForTimeout(seconds * 1000);
    await page.screenshot({ path: `${OUT}/${name}.png` });
    for (const key of keys) await page.keyboard.up(key);
  };
  await phase('straight', ['w'], 9);
  await phase('turn', ['w', 'a'], 5);
  await phase('brake', ['s'], 4);
  await phase('reverse', ['z'], 7);
  await phase('reverse-turn', ['z', 'd'], 5);
  await phase('brake2', ['s'], 3);
  await phase('fast', ['w'], 12);
  await phase('jackknife', ['a', 's'], 4);
  const rows = await page.evaluate(() => window.__rows);
  const by = {};
  for (const row of rows) (by[row.phase] ||= []).push(row);
  const pct = (list, key) => (100 * list.filter((r) => r[key]).length / list.length).toFixed(1);
  for (const [name, list] of Object.entries(by)) {
    const ms = list.map((r) => r.ms).sort((a, b) => a - b), ppm = list.map((r) => r.ppm);
    console.log(`${LEVEL} ${VIEW} ${LONG ? 'ON ' : 'off'} ${name.padEnd(13)} frames ${String(list.length).padStart(4)} `
      + `off-screen ${pct(list, 'off0')}% (4% margin ${pct(list, 'off4')}%) ppm ${Math.min(...ppm).toFixed(1)}-${Math.max(...ppm).toFixed(1)} `
      + `ms med ${ms[Math.floor(ms.length / 2)].toFixed(1)} p95 ${ms[Math.floor(ms.length * 0.95)].toFixed(1)}`);
  }
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
