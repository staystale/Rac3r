// fm-pbpath.mjs - foreman probe: the pole car's racing line ahead of where it brakes (x, y, R per
// point, the spacing) and the level's own centre line there, to tell a real corner from a kink.
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage } from '../lib/determinism.mjs';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const page = await openPage(browser, srv.url, 'sillystone', errors, '&noaudio=1&autopilot=1');
await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.seed(1); window.__rt.step(10); });
await page.evaluate(() => window.__game.launch('sillystone', 'hatch-rwd', { ai: 20, laps: 3 }));
await page.waitForTimeout(800);
const out = await page.evaluate(() => {
  const g = window.__game;
  for (let i = 0; i < 60 * 40 && !(g.start && g.start.green); i++) window.__rt.step(1);
  const pole = g.ai.slice().sort((a, b) => (a.car._slot ?? 99) - (b.car._slot ?? 99))[0];
  const start = { x: Math.round(pole.car.x), y: Math.round(pole.car.y), h: +pole.car.heading.toFixed(2) };
  for (let f = 0; f < 60 * 6.6; f++) window.__rt.step(1);
  const st = pole.drv.state, p = st.path, i = st.i;
  const rows = [];
  for (let k = -10; k < 140; k += 4) { const q = p.pts[(i + k + p.n) % p.n]; rows.push([k, Math.round(q.x), Math.round(q.y), Math.round(q.R), +(q.mu ?? 0).toFixed(2)]); }
  const sub = g.level.subtrack, c = sub && sub.pts ? sub.pts : null;
  const cen = []; if (c) { let best = 0, bd = 1e18; for (let k = 0; k < c.length; k++) { const d = (c[k].x + 92) ** 2 + (c[k].y - 19) ** 2; if (d < bd) { bd = d; best = k; } } for (let k = best - 12; k <= best + 12; k += 2) { const q = c[(k + c.length) % c.length]; cen.push([k - best, Math.round(q.x), Math.round(q.y), q.w ?? q.width ?? null]); } }
  return { cen, width: sub.width, start, at: { x: Math.round(pole.car.x), y: Math.round(pole.car.y) }, sp: p.sp, n: p.n, rows, keys: Object.keys(p).slice(0, 20), subKeys: sub ? Object.keys(sub).slice(0, 20) : null };
});
console.log(JSON.stringify(out, null, 0));
await browser.close(); await srv.close?.(); process.exit(0);
