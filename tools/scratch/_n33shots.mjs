// _n33shots.mjs - pictures of the places where a road crosses over or under another way (a tunnel's
// two mouths, its middle, the road above it, 25 m past each end; a bridge's deck) in four states.
// LEVEL=dongington-national STATES=dd,dr,nd,nr,nh (day dry, day rain, night dry, night rain, night heavy)
// W=440 H=746 DPR=3 OUT=dir GPU=1 NOGL=1 (WebGL off) QUERY="skip=night" LINKSTR=comma list of the owner's switches
// ?rain= and ?night= fix the weather; the car is parked, the camera follows it.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const E = process.env, OUT = E.OUT || 'n33out', LEVEL = E.LEVEL || 'dongington-national';
const W = +(E.W || 440), H = +(E.H || 746), DPR = +(E.DPR || 3);
const STATES = (E.STATES || 'dd,dr,nd,nr').split(',');
const WX = { dd: '', dr: '&rain=0.6', nd: '&night=1', nr: '&night=1&rain=0.6', nh: '&night=1&rain=1' };
const link = E.LINKSTR ? '&' + E.LINKSTR.replace(/,/g, '&') : '';
const query = (E.QUERY ? '&' + E.QUERY.replace(/,/g, '&') : '') + extraQuery();
mkdirSync(OUT, { recursive: true });
const args = E.GPU ? ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
  : ['--mute-audio', '--disable-gpu'];
if (E.MYPORT) process.env.CHECK_PORT = E.MYPORT; // (a stale server may hold the slot's port)
const server = await startServer();
const browser = await launchBrowser({ args });
try {
  for (const st of STATES) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR,
      isMobile: true, hasTouch: true });
    if (E.NOGL) await ctx.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
        return /webgl/.test(kind) ? null : orig.call(this, kind, ...rest); };
    });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.goto(`${server.url}/?touch=1&guide=0&rules=0&menu=1&noaudio=1${WX[st]}${link}${query}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 120000 })
      .catch((err) => { console.log('NOT READY', st, errors.join(' | ').slice(0, 600)); throw err; });
    await page.waitForTimeout(1200);
    await page.evaluate((lv) => { window.__game.menu.hide();
      window.__game.launch(lv, 'track-rwd', { ai: 0, laps: 5 }); }, LEVEL);
    await page.waitForFunction(() => window.__game.car && !window.__game.raceHeld, null,
      { timeout: 120000 }).catch(() => {});
    await page.waitForTimeout(3000);
    const spots = await page.evaluate(async () => {
      const game = window.__game, lv = game.level, lab = await import('/src/lab.ts');
      const out = [];
      const near = (x, y) => lab.findNearestSubtrackPoint(lv.subtrack, x, y);
      (lv.crossings || []).forEach((c, i) => {
        const mx = c.ax + c.dirX * c.length / 2, my = c.ay + c.dirY * c.length / 2;
        const h = Math.atan2(c.dirY, c.dirX);
        const nr = near(mx, my);
        out.push({ name: `${c.kind}${i}-over`, x: nr.x, y: nr.y, heading: nr.heading ?? h });
        out.push({ name: `${c.kind}${i}-mid`, x: mx, y: my, heading: h });
        out.push({ name: `${c.kind}${i}-startmouth`, x: c.ax - c.dirX * 3, y: c.ay - c.dirY * 3, heading: h });
        out.push({ name: `${c.kind}${i}-past`, x: c.ax + c.dirX * (c.length + 25), y: c.ay + c.dirY * (c.length + 25), heading: h });
      });
      for (const p of lv.props || []) if (/footbridge|^bridge$/.test(p.kind)) {
        const nr = near(p.x, p.y);
        out.push({ name: `${p.kind}-${Math.round(p.x)}_${Math.round(p.y)}`, x: p.x, y: p.y, heading: nr.heading ?? p.rot ?? 0 });
      }
      return out;
    });
    const only = E.ONLY ? E.ONLY.split(',') : null;
    for (const s of spots) {
      if (only && !only.some((o) => s.name.includes(o))) continue;
      await page.evaluate((one) => {
        const car = window.__game.car;
        Object.assign(car, { x: one.x, y: one.y, heading: one.heading, vx: 0, vy: 0, yawRate: 0 });
        car._p = null;
        window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1,
          reverse: 0, shiftUp: false, shiftDown: false });
      }, s);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}/${LEVEL}-${st}-${s.name}.png` });
    }
    console.log(st, spots.length, 'spots', errors.length ? 'ERR ' + errors[0] : '');
    await ctx.close();
  }
} finally { await browser.close(); server.stop(); }
