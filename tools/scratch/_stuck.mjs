// _stuck.mjs: where the demo driver stalls: STAGE=dakar-2 node tools/scratch/_stuck.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, installDriver } from '../lib/determinism.mjs';
const id = process.env.STAGE || 'dakar-2';
const srv = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const errors = [];
  const page = await openPage(browser, srv.url, id, errors, '&dakar=1&noaudio=1&skip=world,ground,car');
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(([lv, ai]) => window.__game.launch(lv, 'rally-4x4', { ai }), [id, Number(process.env.AI || 0)]);
  await page.waitForTimeout(400);
  await page.evaluate(installDriver);
  let prevHits = 0;
  for (let n = 0; n < 3000; n++) {
    const s = await page.evaluate(() => { window.__rt.step(20); const g = window.__game, c = g.car;
      const near = g.level.bumps.filter((b) => Math.hypot(b.x - c.x, b.y - c.y) < 40).map((b) => `${b.kind}@${Math.round(b.x - c.x)},${Math.round(b.y - c.y)}`).slice(0, 4);
      const cov = g.level.covers.filter((v) => Math.hypot(v.x - c.x, v.y - c.y) < 40).length;
      return { t: +g.stage.t.toFixed(0), st: g.stage.state, x: Math.round(c.x), y: Math.round(c.y), v: Math.round(Math.hypot(c.vx, c.vy) * 3.6), surf: c.surface && c.surface.id, near, water: cov, last: g.stage.last, hits: c.dmgHits, bill: Math.round(c.dmgBill || 0), eng: Math.round(c.engT || 0) }; });
    if (s.hits !== prevHits || n % 60 === 0) console.log(JSON.stringify(s));
    if (s.hits !== prevHits) console.log(JSON.stringify(await page.evaluate(() => { const g = window.__game, c = g.car, d = (o) => Math.round(Math.hypot(o.x - c.x, o.y - c.y)); return { solids: g.level.props.filter((p) => d(p) < 14).map((p) => `${p.kind}@${Math.round(p.x - c.x)},${Math.round(p.y - c.y)} s${p.s || ''}`), ai: g.ai.map((a) => d(a.car) + 'm v' + Math.round(Math.hypot(a.car.vx, a.car.vy))), cones: g.level.cones.filter((p) => d(p) < 10).map((p) => `${p.kind}@${Math.round(p.x - c.x)},${Math.round(p.y - c.y)}`), bumps: g.level.bumps.filter((b) => Math.hypot(b.x - c.x, b.y - c.y) < 40).map((b) => `${b.kind} r${b.r || b.R || b.len} h${b.h || b.d} @${Math.round(b.x - c.x)},${Math.round(b.y - c.y)}`) }; })));
    prevHits = s.hits;
    if (s.v === 0 && s.t > 400) {
      console.log(JSON.stringify(await page.evaluate(() => { const g = window.__game, c = g.car, d = (o) => Math.round(Math.hypot(o.x - c.x, o.y - c.y));
        return { h: c.heading.toFixed(2), props: g.level.props.filter((p) => d(p) < 12).map((p) => `${p.kind}@${Math.round(p.x - c.x)},${Math.round(p.y - c.y)} s${p.s || ''}`), cones: g.level.cones.filter((p) => d(p) < 8).map((p) => `${p.kind}@${Math.round(p.x - c.x)},${Math.round(p.y - c.y)}`), car: Object.fromEntries(Object.entries(c).filter(([k, v]) => typeof v === 'number').map(([k, v]) => [k, +v.toFixed(2)])), bumps: g.level.bumps.filter((b) => Math.hypot(b.x - c.x, b.y - c.y) < 30).map((b) => `${b.kind} r${b.r || b.R || b.len} h${b.h || b.d} @${Math.round(b.x - c.x)},${Math.round(b.y - c.y)}`), ai: g.ai.map((a) => `${d(a.car)}m v${Math.round(Math.hypot(a.car.vx, a.car.vy))}`) }; })));
      break;
    }
    if (s.last != null) break;
  }
} finally { await browser.close(); srv.stop(); }
