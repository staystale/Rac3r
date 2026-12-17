// eo-frames.mjs (from el-prof.mjs, worker EO) - ?tcperf off/on, 50 % and 100 %, REPS rounds, gaps + CPU profile + view size. PROFILE THE TEST CENTRE at 50 % and 100 % traffic (worker EL, measure-only).
// 844x390, CPU x4, car parked mid-site. Per run: GAPS seconds of rAF gaps with car counts sampled
// (roam cars by distance and in view), then a CDP Profiler window of PROF seconds. Profiles are written
// to OUT (cpuprofile json). node tools/scratch/el-prof.mjs OUTDIR [gaps=12] [prof=15] [cpu=4]
// (ONE browser, nothing else running; the server and browser are stopped at the end)
import { writeFileSync, mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const REPS = +(process.env.REPS || 3);
const out = process.argv[2], gaps = +(process.argv[3] || 12), profS = +(process.argv[4] || 15), cpu = +(process.argv[5] || 4);
mkdirSync(out, { recursive: true });
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const BASE = '/?pc=1&guide=0&menu=0&tcmap=1&tcpark=1&parkedsys=1&tclicence=1&level=testcentre&tcbusy=1&tcmissions2=1&tcexaminer=1';
const runs = []; for (let rep = 0; rep < REPS; rep++) for (const [label, query, share] of [['p50off', '', 0.5], ['p50on', '&tcperf=1', 0.5], ['p100off', '', 1], ['p100on', '&tcperf=1', 1]]) runs.push([label, query, share]);
const results = [];
let n = 0;
for (const [label, query, share] of runs) {
  n++;
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(srv.url + BASE + query);
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.mouse.click(422, 195);
  await page.waitForTimeout(2000);
  await page.evaluate((s) => {
    const game = window.__game;
    game.traffic.startRoam(game.level, s);
    const car = game.car; car.x = -60; car.y = -2; car.vx = car.vy = 0; car.heading = 0; game.renderer.snap(car);
  }, share);
  await page.waitForTimeout(8000);
  if (n === 1) console.log('VIEW', JSON.stringify(await page.evaluate(() => { const r = window.__game.renderer; const ppm = r.toScreenX(1) - r.toScreenX(0); return { W: r.W, H: r.H, ppm, halfW: r.W / ppm / 2, halfH: r.H / ppm / 2, halfDiag: Math.hypot(r.W, r.H) / ppm / 2, margin14: 14 }; })));
  const session = await ctx.newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  // gaps + counts
  const g = await page.evaluate((secs) => new Promise((done) => {
    const game = window.__game, r = game.renderer;
    const gp = []; let last = performance.now(); const end = last + secs * 1000; let nextS = last;
    const counts = []; let perFrame = [];
    const sample = () => {
      const w = game.traffic.roamWorld(); const c = game.car; let near = 0, view = 0, far = 0, moving = 0, d60 = 0, all = 0;
      for (const rc of w.cars) { const k = rc.car; if (k.engineOff) continue; all++;
        const d = Math.hypot(k.x - c.x, k.y - c.y); const sx = r.toScreenX(k.x), sy = r.toScreenY(k.y);
        const inV = sx > -40 && sx < r.W + 40 && sy > -40 && sy < r.H + 40;
        if (d < 60) d60++; if (inV) view++; if (d < 45) near++; if (!inV && d >= 60) far++; if (Math.hypot(k.vx, k.vy) > 0.5) moving++; }
      counts.push({ all, moving, d60, view, d45: near, farOutOfView60: far, parkedRoamPool: w.cars.length - all, liveTraffic: game.traffic.cars.length });
    };
    const tick = (now) => { gp.push(now - last); last = now; if (now >= nextS) { sample(); nextS = now + 500; }
      if (now < end) requestAnimationFrame(tick); else { gp.sort((a, b) => a - b);
        done({ frames: gp.length, median: +gp[gp.length >> 1].toFixed(2), p95: +gp[Math.floor(gp.length * 0.95)].toFixed(2), max: +gp[gp.length - 1].toFixed(1), counts }); } };
    requestAnimationFrame(tick);
  }), gaps);
  const avg = (k) => +(g.counts.reduce((a, c) => a + c[k], 0) / g.counts.length).toFixed(1);
  const cn = { all: avg('all'), moving: avg('moving'), d60: avg('d60'), view: avg('view'), d45: avg('d45'), far60: avg('farOutOfView60'), pool: avg('parkedRoamPool'), liveTraffic: avg('liveTraffic') };
  // profile
  await session.send('Profiler.enable');
  await session.send('Profiler.setSamplingInterval', { interval: 200 });
  await session.send('Profiler.start');
  const prof = await page.evaluate((secs) => new Promise((done) => { const t0 = performance.now(); let f = 0; const tick = (now) => { f++; if (now - t0 < secs * 1000) requestAnimationFrame(tick); else done({ frames: f, ms: now - t0 }); }; requestAnimationFrame(tick); }), profS);
  const { profile } = await session.send('Profiler.stop');
  writeFileSync(`${out}/${label}-${n}.cpuprofile`, JSON.stringify(profile));
  const row = { n, label, cpu, median: g.median, p95: g.p95, max: g.max, frames: g.frames, profFrames: prof.frames, profMs: +prof.ms.toFixed(0), counts: cn, errors: errors.length };
  results.push(row);
  console.log(JSON.stringify(row));
  writeFileSync(`${out}/counts-${label}-${n}.json`, JSON.stringify(g.counts));
  await ctx.close();
}
writeFileSync(`${out}/summary.json`, JSON.stringify(results, null, 1));
await browser.close();
srv.stop();
process.exit(0);
