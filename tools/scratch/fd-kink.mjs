// fd-kink.mjs - round 4: the whole field at the owner's Sillystone corner (the first corner of the line after the
// start), by car class: each AI car's speed 40 m before the apex, its peak braking decel in the 120 m before the apex,
// and whether it went off the road (centre > 1 m past the edge) or spun (slide over 70 deg) from 80 m before to 60 m
// after, on the first pass. Per class: n cars, entry speed (min / median / max km/h), peak g (median / max), offs, spins.
// CARS=hatch-rwd,f2-rwd,lambo-awd SEEDS=1,2,3 RAC3R_QUERY="&wideline=1" FDX_NAME=value (dials) node tools/scratch/fd-kink.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage as openOnce } from '../lib/determinism.mjs';
// (the PC is shared: a page that is slow to load is tried again)
const openPage = async (...args) => { for (let tryN = 0; ; tryN++) { try { return await openOnce(...args); } catch (error) { console.log('LOADFAIL', tryN, String(error).slice(0, 80), JSON.stringify(args[3]).slice(0, 600)); if (tryN >= 5) throw error; await new Promise((done) => setTimeout(done, 10000)); } } };
const LEVEL = process.env.LEVEL || 'sillystone', CARS = (process.env.CARS || 'hatch-rwd,f2-rwd,lambo-awd,track-rwd').split(',');
const SEEDS = (process.env.SEEDS || '1,2,3').split(',').map(Number);
const srv = await startServer();
const dials = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.startsWith('FDX_')).map(([key, value]) => [key.slice(4), +value]));
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
for (const car of CARS) {
  const rows = [];
  for (const seed of SEEDS) {
    const errors = [];
    // (a fresh browser for each run: a second page after the long run of the first would not load on the shared PC)
    const browser = await launchBrowser({ args: ['--disable-gpu'] });
    const page = await openPage(browser, srv.url, LEVEL, errors, '&noaudio=1&autopilot=1' + extraQuery());
    await page.evaluate(([s, extra]) => { for (const [name, value] of Object.entries(extra)) window['__' + name] = value; dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.seed(s); window.__rt.step(10); }, [seed, dials]);
    await page.evaluate(([lv, carId]) => window.__game.launch(lv, carId, { ai: 20, laps: 3 }), [LEVEL, car]);
    await page.waitForTimeout(800);
    const out = await page.evaluate(async () => {
      const g = window.__game, { racingLine } = await import('/src/ai/line.ts'), { querySubtrack } = await import('/src/world/tyrewall.ts');
      const line = racingLine(g.level), sub = g.level.subtrack;
      for (let i = 0; i < 60 * 40 && !(g.start && g.start.green); i++) window.__rt.step(1);
      const pole = g.ai.slice().sort((a, b) => (a.car._slot ?? 99) - (b.car._slot ?? 99))[0];
      // the first corner ahead of the pole car
      let near = 0, best = 1e18; line.pts.forEach((p, i) => { const d = (p.x - pole.car.x) ** 2 + (p.y - pole.car.y) ** 2; if (d < best) { best = d; near = i; } });
      let corner = null, at = 1e9; line.corners.forEach((k) => { const ahead = (k.apex - near + line.n) % line.n; if (ahead > 40 / line.sp && ahead < at) { at = ahead; corner = k; } });
      const apex = corner.apex, per = (m) => Math.round(m / line.sp);
      const recs = g.ai.map((entry) => ({ entry, v40: null, prev: null, gMax: 0, off: false, spin: false, done: false }));
      for (let f = 0; f < 60 * 45; f++) {
        window.__rt.step(1);
        for (const rec of recs) {
          const c = rec.entry.car, i = rec.entry.drv.state.i, back = ((apex - i + line.n) % line.n), v = Math.hypot(c.vx, c.vy);
          if (back > line.n / 2 || rec.done) { if (!(back > line.n / 2) || rec.done) continue; }
          const m = back * line.sp, past = ((i - apex + line.n) % line.n) * line.sp;
          const inWin = (back <= per(120) && back >= 0) || (past <= 60 && back > line.n / 2);
          if (back <= per(40) && rec.v40 === null && back >= per(36)) rec.v40 = v;
          if (back <= per(120) && rec.prev != null) rec.gMax = Math.max(rec.gMax, (rec.prev - v) * 60 / 9.81);
          rec.prev = v;
          if (back <= per(80) || past <= 60) {
            const q = querySubtrack(sub, c.x, c.y); if (Number.isFinite(q.dist) && q.dist > sub.width / 2 + 1) rec.off = true;
            let slide = Math.atan2(c.vy, c.vx) - c.heading; slide = Math.abs(Math.atan2(Math.sin(slide), Math.cos(slide))); if (v > 5 && slide > 1.22) rec.spin = true;
          }
          if (past > 60 && back > line.n / 2) rec.done = true;
        }
      }
      return recs.filter((r) => r.v40 !== null).map((r) => ({ v: +(r.v40 * 3.6).toFixed(0), g: +r.gMax.toFixed(2), off: r.off, spin: r.spin }));
    });
    rows.push(...out);
    if (errors.length) console.log('  ERR', errors[0]);
    await browser.close();
  }
  console.log('KINKROWS ' + car + ' ' + SEEDS.join(',') + ' ' + JSON.stringify(rows.map((r) => [r.v, r.g, +r.off, +r.spin])));
  const v = rows.map((r) => r.v), g = rows.map((r) => r.g);
  console.log(`KINK ${car}${process.env.RAC3R_QUERY || ''}: ${rows.length} cars | entry km/h min ${Math.min(...v)} / med ${med(v)} / max ${Math.max(...v)} | peak g med ${med(g).toFixed(2)} max ${Math.max(...g).toFixed(2)} | offs ${rows.filter((r) => r.off).length} spins ${rows.filter((r) => r.spin).length}`);
}
srv.stop(); process.exit(0);
