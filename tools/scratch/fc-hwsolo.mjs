// fc-hwsolo.mjs - scripted-throttle run of a highway with a finish: the counter at the green, the
// finish firing, the results showing. CHECK_PORT=8196 node tools/scratch/fc-hwsolo.mjs [case,...]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { gotoGame } from '../lib/browser.mjs';
const CASES = {
  solo5: ['solo 5 km', { ai: 0, finish: 'km5' }],
  solo3m: ['solo 3 min', { ai: 0, finish: 'min3' }],
  ai5: ['ai3 5 km', { ai: 3, finish: 'km5' }],
  endless: ['solo endless', { ai: 0, finish: 'endless' }],
};
// page side: a fake clock and rAF queue the script steps; a frame is 100 ms (the sim's 12-step cap)
function installFastClock() {
  let clock = 1000, seed = 0, nextId = 1, queue = [];
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
  performance.now = () => clock;
  Date.now = () => 1.7e12 + clock;
  window.requestAnimationFrame = (callback) => { queue.push({ id: nextId, callback }); return nextId++; };
  window.cancelAnimationFrame = (id) => { queue = queue.filter((entry) => entry.id !== id); };
  window.__rt = { step: (count) => { for (let i = 0; i < count; i++) { clock += 100; const run = queue; queue = []; for (const e of run) e.callback(clock); } } };
}
const pick = (process.argv[2] || 'solo5,solo3m,ai5,endless').split(',');
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const key of pick) {
    const [name, opts] = CASES[key];
    const errors = [];
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.addInitScript(installFastClock);
    await gotoGame(page, `${srv.url}/?touch=1&menu=1&guide=0&rules=0&loadscreen=0&tapgate=0&level=highway&noaudio=1${process.env.FC_Q || ''}`, 'window.__rt');
    await page.waitForTimeout(300);
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(5); });
    
    await page.evaluate((o) => window.__game.launch('highway', 'hatch-rwd', o), opts);
    await page.waitForTimeout(500);
    if (!process.env.FC_AUTO) await page.evaluate(async (sign) => {
      const game = window.__game, hw = await import('/src/highway.ts');
      let hint = null;
      game.input.update = () => {
        const car = game.car, fr = hw.roadFrame(game.level, car.x, car.y, hint);
        if (!fr) return { steer: 0, throttle: 1, brake: 0, handbrake: false, reverse: 0 };
        hint = fr.s;
        const speed = Math.hypot(car.vx, car.vy), top = Number(window.__top || 27);
        let err = Math.atan2(fr.dy, fr.dx) - car.heading;
        err = Math.atan2(Math.sin(err), Math.cos(err));
        const geo = game.level._hw.geo, lane = geo.centres[geo.centres.length - 1];
        const steer = Math.max(-1, Math.min(1, sign * (1.2 * err - 0.06 * (fr.off - lane))));
        // (about 100 km/h)
        return { steer, throttle: speed < top ? 1 : 0.15, brake: speed > top + 4 ? 0.3 : 0, handbrake: false,
          reverse: 0 };
      };
    }, Number(process.env.FC_SIGN || 1));
    await page.evaluate((top) => { window.__top = top; }, Number(process.env.FC_MS || 27));
    const snap = () => page.evaluate(() => {
      const g = window.__game, f = g.flow;
      return { t: +(g.start?.t ?? 0).toFixed(1), green: !!g.start?.green, tGreen: +(g.start?.tGreen ?? 0).toFixed(1),
        hwDist: Math.round(g.hwDist ?? -1), off: g.car._hwf ? +g.car._hwf.off.toFixed(1) : null, flowT: f ? +f.t.toFixed(1) : null, fin: f?.finish ? Math.round(f.finish.m ?? f.finish.t) : null,
        runM: f ? Math.round(f.runM ?? -1) : null, fs: f?.finish?.s != null ? Math.round(f.finish.s) : null, ps: f ? Math.round(f.entries.find((e) => e.player).car._hwf?.s ?? -1) : null, state: f ? f.state : null, why: f?.endWhy ?? null, shown: !!g.flowShown,
         kmh: Math.round(Math.hypot(g.car.vx, g.car.vy) * 3.6) };
    });
    console.log('==', name, JSON.stringify(await snap()));
    let greenShot = false;
    const shotBase = process.env.FC_SHOT || `${process.env.TEMP}/fc`;
    for (let i = 0; i < 80; i++) {
      await page.evaluate(() => window.__rt.step(50));
      const s = await snap();
      if (s.green && !greenShot) { greenShot = true; await page.screenshot({ path: `${shotBase}-${key}-green.png` }); }
      if (i % (+process.env.FC_EVERY || 3) === 0 || s.state === 'done') console.log(JSON.stringify(s));
      if (s.state === 'done') { await page.evaluate(() => window.__rt.step(40)); break; }
    }
    await page.waitForTimeout(200);
    console.log('dbg', JSON.stringify(await page.evaluate(() => ({ doneAt: window.__game.flowDoneAt, now: performance.now(), shown: window.__game.flowShown, mode: window.__game.mode, menuEl: !!document.querySelector('#menu, .pane') }))));
    console.log('results text:', JSON.stringify(await page.evaluate(() => document.querySelector('.res')?.innerText ?? document.body.innerText.slice(0, 200))));
    await page.screenshot({ path: `${shotBase}-${key}-end.png` });
    console.log(errors.length ? 'ERR ' + errors[0] : 'no page errors');
    await page.context().close();
  }
} finally { await browser.close(); srv.stop(); }
process.exit(0);
