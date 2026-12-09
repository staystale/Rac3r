// _camstart.mjs - THE CAMERA FROM THE FIRST SHOWN FRAME (scratch): game.launch on a level with the rig, every frame from the
// launch call on: the zoom (ppm), the camera's place relative to the car (css px) and the car's speed; then W held from 4 s.
// Reports the largest frame-to-frame zoom change (%), the largest camera-vs-car jump (px, second difference: a smooth pan is
// 0), the same after the fly-in (from 3.5 s), and the zoom at 1 s steps. LONGCAM=1 adds ?longcam=1; LEVEL=highway|lab|thruston
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const LONG = process.env.LONGCAM === '1', LEVEL = process.env.LEVEL || 'highway', CAR = process.env.CAR || 'scanyah-r450';
const server = await startServer(), browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1&cargomore=1&cargoloose=1`
    + `${LONG ? '&longcam=1' : ''}`);
  await page.waitForTimeout(1200); await page.mouse.click(195, 400); await page.waitForTimeout(800);
  await page.evaluate(([level, car]) => {
    const game = window.__game; window.__rows = [];
    const t0 = performance.now();
    const tick = (now) => {
      const [x0, y0, x1, y1] = game.renderer.viewBounds, ppm = game.renderer.PPM, c = game.car;
      window.__rows.push({ t: (now - t0) / 1000, ppm, rx: ((x0 + x1) / 2 - game.drawn.x) * ppm, ry: ((y0 + y1) / 2 - game.drawn.y) * ppm,
        v: Math.hypot(c.vx, c.vy), fly: !!game.renderer.flying });
      if (now - t0 < 14000) requestAnimationFrame(tick);
    };
    game.launch(level, car, { ai: 0, traffic: level === 'highway' ? 1 : undefined, weather: { mode: 'dry', season: 2, seed: 4 } });
    requestAnimationFrame(tick);
  }, [LEVEL, CAR]);
  await page.waitForTimeout(4000);
  await page.keyboard.down('w');
  await page.waitForTimeout(10500);
  const rows = await page.evaluate(() => window.__rows);
  const report = (label, from, to) => {
    let maxZ = 0, maxJ = 0, atZ = 0, atJ = 0;
    for (let i = 2; i < rows.length; i++) {
      if (rows[i].t < from || rows[i].t > to) continue;
      const zoomStep = Math.abs(rows[i].ppm / rows[i - 1].ppm - 1) * 100;
      const jump = Math.hypot(rows[i].rx - 2 * rows[i - 1].rx + rows[i - 2].rx, rows[i].ry - 2 * rows[i - 1].ry + rows[i - 2].ry);
      if (zoomStep > maxZ) { maxZ = zoomStep; atZ = rows[i].t; }
      if (jump > maxJ) { maxJ = jump; atJ = rows[i].t; }
    }
    console.log(`  ${label.padEnd(18)} max zoom step ${maxZ.toFixed(2)}% (t ${atZ.toFixed(2)})  max camera jump ${maxJ.toFixed(1)} px (t ${atJ.toFixed(2)})`);
  };
  console.log(LEVEL, CAR, LONG ? 'longcam ON' : 'longcam off', 'frames', rows.length, 'fly-in ends at', (rows.find((r, i) => i > 3 && !r.fly) || {}).t);
  report('whole run', 0, 99); report('fly-in (0-2.4 s)', 0, 2.4); report('after fly-in', 2.4, 99); report('driving (4 s on)', 4.2, 99);
  console.log('  ppm by second:', [0, 1, 2, 3, 4, 5, 6, 8, 10, 12].map((s) => { const r = rows.find((x) => x.t >= s); return r ? `${s}s ${r.ppm.toFixed(1)}` : ''; }).join(' | '));
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 2).join('|') : 'no page errors');
} finally { await browser.close(); server.stop(); }
