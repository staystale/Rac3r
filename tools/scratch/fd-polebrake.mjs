// fd-polebrake.mjs - fm-polebrake (foreman's probe) with a summary: the pole car's first BRAKE
// (the driver's onBrake) after the green: where, the speed, and the peak decel of that braking, per
// seed. RAC3R_QUERY adds switches (&wideline=1); SEEDS=1,2,3
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage } from '../lib/determinism.mjs';
const SEEDS = (process.env.SEEDS || '1,2,3').split(',').map(Number);
const LEVEL = process.env.LEVEL || 'sillystone';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
for (const seed of SEEDS) {
  const errors = [];
  const page = await openPage(browser, srv.url, LEVEL, errors, '&noaudio=1&autopilot=1' + extraQuery());
  const dials = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.startsWith('FDX_')).map(([key, value]) => [key.slice(4), +value]));
  await page.evaluate(([s, extra]) => { for (const [name, value] of Object.entries(extra)) window['__' + name] = value; dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.seed(s); window.__rt.step(10); }, [seed, dials]);
  await page.evaluate(([lv, carId]) => window.__game.launch(lv, carId, { ai: 20, laps: 3 }), [LEVEL, process.env.CAR || 'hatch-rwd']);
  await page.waitForTimeout(800);
  const log = await page.evaluate(() => {
    const g = window.__game, out = [];
    // wait for the green
    for (let i = 0; i < 60 * 40 && !(g.start && g.start.green); i++) window.__rt.step(1);
    const pole = g.ai.slice().sort((a, b) => (a.car._slot ?? 99) - (b.car._slot ?? 99))[0];
    let prev = 0;
    for (let f = 0; f < 60 * 30; f++) {
      window.__rt.step(1);
      const c = pole.car, v = Math.hypot(c.vx, c.vy), st = pole.drv && pole.drv.state || {};
      if (f % 6 === 0) {
        out.push({ t: +(f / 60).toFixed(1), v: +v.toFixed(1), a: +((v - prev) * 10).toFixed(1),
          cap: st.follow ? +(st.followCap ?? 0).toFixed(1) : null, why: st.followWhy || '', conf: !!st.conflict,
          slot: c._slot, x: Math.round(c.x), y: Math.round(c.y), vT: +(st.vT ?? 0).toFixed(1), vPlan: +(st.vPlan ?? 0).toFixed(1), brk: !!st.onBrake, ff: +(st.zoneFF ?? 0).toFixed(2), mist: st.mist ? JSON.stringify(st.mist).slice(0, 80) : null, ...(() => { const p = st.path, i = st.i; if (!p || i == null) return {}; let rMin = 1e9, at = 0; for (let k = 0; k < 60; k++) { const q = p.pts[(i + k) % p.n]; if (q.R < rMin) { rMin = q.R; at = k; } } return { R: Math.round(p.pts[i].R), rMinAhead: Math.round(rMin), rMinAtM: Math.round(at * (p.sp || 1)) }; })() });
        prev = v;
      }
    }
    return out;
  });
  // the first lift or brake (accel under -1.5 m/s2 at over 15 m/s) and its neighbours
  const b0 = log.findIndex((r, k) => k > 3 && r.brk && log[k - 1].v > 15);
  if (b0 >= 0) { let end = b0; while (end + 1 < log.length && (log[end + 1].brk || log[end + 1].a < -1)) end++; const seg = log.slice(b0, end + 1); console.log(`  FIRST BRAKE seed ${seed}: t ${log[b0].t} s at (${log[b0].x},${log[b0].y}) v ${(log[b0].v * 3.6).toFixed(0)} km/h, peak decel ${Math.max(...seg.map((r) => -r.a)).toFixed(1)} m/s2 (${(Math.max(...seg.map((r) => -r.a)) / 9.81).toFixed(2)} g), lasts ${(seg.length * 0.1).toFixed(1)} s, v after ${(seg[seg.length - 1].v * 3.6).toFixed(0)} km/h`); }
  const i = log.findIndex((r, k) => k > 3 && r.a < -1.5 && log[k - 1].v > 15);
  console.log(`seed ${seed}: top ${Math.max(...log.map((r) => r.v))} m/s; first slow at ${i < 0 ? 'none' : log[i].t + ' s'}`);
  if (i >= 0) for (const r of log.slice(Math.max(0, i - 4), i + 6)) console.log('  ', JSON.stringify(r));
  if (errors.length) console.log('  ERR', errors[0]);
  await page.context().close();
}
await browser.close(); srv.stop(); process.exit(0);
