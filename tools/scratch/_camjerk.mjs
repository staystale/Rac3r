// _camjerk.mjs - how smooth is the camera? (scratch) The rig on a level driven by keys; every animation frame the view's
// centre (renderer.viewBounds) and zoom are read; per phase: the centre's frame-to-frame step (px, at that frame's ppm)
// minus the previous step = jerk; median / p95 / max of |jerk| (css px), and the zoom's step (%). LONGCAM=1 adds ?longcam=1.
// node tools/scratch/_camjerk.mjs <level>
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const LEVEL = process.argv[2] || 'highway', LONG = process.env.LONGCAM === '1';
const server = await startServer(), browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1&cargomore=1&cargoloose=1`
    + `${LONG ? '&longcam=1' : ''}`);
  await page.waitForTimeout(1200); await page.mouse.click(195, 400); await page.waitForTimeout(800);
  await page.evaluate(async (level) => {
    const game = window.__game;
    game.launch(level, 'scanyah-r450', { ai: 0, traffic: level === 'highway' ? 1 : undefined, weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 7000));
    window.__phase = 'start'; window.__rows = [];
    const tick = (now) => {
      const [x0, y0, x1, y1] = game.renderer.viewBounds, ppm = game.renderer.PPM, car = game.car;
      window.__rows.push({ phase: window.__phase, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, ppm, now,
        carx: car.x, cary: car.y });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, LEVEL);
  const phase = async (name, keys, seconds) => {
    await page.evaluate((label) => { window.__phase = label; }, name);
    for (const key of keys) await page.keyboard.down(key);
    await page.waitForTimeout(seconds * 1000);
    for (const key of keys) await page.keyboard.up(key);
  };
  await phase('drive', ['w'], 10); await phase('turn', ['w', 'a'], 3); await phase('brake', ['s'], 4);
  await phase('reverse', ['z'], 6); await phase('drive2', ['w'], 8);
  const rows = await page.evaluate(() => window.__rows);
  const by = {};
  rows.forEach((row, index) => { if (index > 2) (by[row.phase] ||= []).push([rows[index - 2], rows[index - 1], row]); });
  for (const [name, list] of Object.entries(by)) {
    // the camera's place relative to the car, px: it should change smoothly; its 2nd difference is the jerk
    const jerk = [], zoomStep = [];
    for (const [a, b, c] of list) {
      const rel = (r) => [(r.cx - r.carx) * r.ppm, (r.cy - r.cary) * r.ppm];
      const [ax, ay] = rel(a), [bx, by2] = rel(b), [cx, cy] = rel(c);
      jerk.push(Math.hypot(cx - 2 * bx + ax, cy - 2 * by2 + ay));
      zoomStep.push(Math.abs(c.ppm / b.ppm - 1) * 100);
    }
    const sorted = (list2) => [...list2].sort((p, q) => p - q);
    const j = sorted(jerk), z = sorted(zoomStep), at = (s, f) => s[Math.floor(s.length * f)];
    console.log(`${LEVEL} ${LONG ? 'ON ' : 'off'} ${name.padEnd(7)} frames ${list.length} cam-vs-car jerk px med ${at(j, 0.5).toFixed(2)} p95 ${at(j, 0.95).toFixed(2)} max ${j[j.length - 1].toFixed(1)} | zoom step % med ${at(z, 0.5).toFixed(3)} p95 ${at(z, 0.95).toFixed(3)} max ${z[z.length - 1].toFixed(2)}`);
  }
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 2).join('|') : 'no page errors');
} finally { await browser.close(); server.stop(); }
