// _rigradius.mjs - WHY THE CAB'S REAL PATH IS TIGHTER THAN THE LINE (measure only, ?aitrailers): one
// lone AI Scanyah (TRAILER=box, or none), every 2nd step through progress FROM..TO m: the line's
// radius, the cab's own radius (speed / yaw rate), the cab's and trailer's sideways acceleration
// against speed x yaw rate (the rest is the pin's pull), steer, the cab's cross-track error to the line
// and to its aim, the aim's parts (line off, lean, dodge, rest), the hitch angle.
// TRAILER=box SEED=1 FROM=60 TO=125 CHECK_PORT=8092 node tools/scratch/_rigradius.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

async function trace([frames, from, to]) {
  const game = window.__game, rigLine = await import('/src/ai/rigLine.ts');
  const car = game.ai[0].car, drv = game.ai[0].drv;
  const rows = [];
  let greenAt = -1;
  for (let frame = 0; frame < frames; frame++) {
    window.__rt.step(1);
    if (greenAt < 0 && game.start && game.start.green) greenAt = frame;
    if (greenAt < 0 || frame % 2) continue;
    const prog = car._prog ?? 0;
    if (prog < from || prog > to) continue;
    const st = drv.state, pts = st.path.pts, pt = pts[st.i], tr = car.trailer;
    const speed = Math.hypot(car.vx, car.vy), yaw = car.yawRate;
    const crossLine = (car.x - pt.x) * -Math.sin(pt.h) + (car.y - pt.y) * Math.cos(pt.h);
    const hold = st.steerHold, aim = hold ? hold.lineOff + hold.latT : NaN;
    const lean = rigLine.rigLeanAt(st.path, st.i, car.spec.aiRig);
    const hitch = tr ? Math.atan2(Math.sin(tr.heading - car.heading), Math.cos(tr.heading - car.heading)) : 0;
    rows.push({ t: +((frame - greenAt) / 60).toFixed(2), prog: Math.round(prog), v: +speed.toFixed(2),
      lineR: Math.round(pt.R), turn: pt.turn, cabR: Math.round(speed / Math.max(1e-3, Math.abs(yaw))),
      yaw: +yaw.toFixed(3), steerDeg: +(car.delta * 57.3).toFixed(1),
      cabAy: +(car.t.ay).toFixed(2), cabKin: +(speed * yaw).toFixed(2),
      trAy: tr ? +(tr.t?.ay ?? 0).toFixed(2) : null, trKin: tr ? +(speed * tr.yawRate).toFixed(2) : null,
      crossLine: +crossLine.toFixed(2), aim: +aim.toFixed(2), lineOff: +(pt.off ?? 0).toFixed(2),
      lean: +lean.toFixed(2), dodge: +(st.dodge ?? 0).toFixed(2),
      idx: st.i, ph: +pt.h.toFixed(4), ch: +car.heading.toFixed(4), cx: +car.x.toFixed(2), cy: +car.y.toFixed(2), px: +pt.x.toFixed(2), py: +pt.y.toFixed(2),
      hitchDeg: +(hitch * 57.3).toFixed(1), lineAy: +(speed * speed / pt.R).toFixed(2) });
  }
  return rows;
}
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const trailer = process.env.TRAILER || 'box';
  const page = await openPage(browser, server.url, 'thruston', errors, '&skip=world,ground,car&autopilot=1&aitrailers=1');
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((value) => window.__rt.seed(value), Number(process.env.SEED || 1));
  await page.evaluate(launchLevel, ['thruston', { car: 'scanyah-r450', ai: 1, diff: 2, aiCars: 'same', traffic: 0, trailer }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => window.__rt.step(5));
  const rows = await page.evaluate(trace, [Number(process.env.RUN_S || 40) * 60, Number(process.env.FROM || 60), Number(process.env.TO || 125)]);
  console.log(JSON.stringify(rows));
  console.log('masses kg cab/trailer ' + await page.evaluate(() => { const c = window.__game.ai[0].car; return c.spec.mass + ' / ' + (c.trailer ? c.trailer.spec.mass : '-'); }));
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally { await browser.close(); server.stop?.(); }
