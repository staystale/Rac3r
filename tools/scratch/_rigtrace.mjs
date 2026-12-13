// _rigtrace.mjs - ONE AI RIG'S DRIVING, TRACED (scratch, ?aitrailers): per 0.1 s while its progress is
// in [FROM, TO] m: speed, planned speed, path radius, lateral place of the cab and of the
// trailer's middle off the road's middle (+ left), the hitch angle, the front wheels' angle and
// the worst corner of the trailer off the road edge.
// LEVEL=thruston TRAILER=box SEED=1 RIG=1 FROM=250 TO=420 SW=on RUN_S=60 CHECK_PORT=8092 node tools/scratch/_rigtrace.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

async function trace([frames, rig, from, to]) {
  const game = window.__game, querySub = (await import('/src/world/tyrewall.ts')).querySubtrack;
  const sub = game.level.subtrack, car = game.ai[rig].car, drv = game.ai[rig].drv;
  const signed = (body) => { const hit = querySub(sub, body.x, body.y);
    return hit.side === 'left' ? hit.dist : -hit.dist; };
  const worst = (body) => {
    const cos = Math.cos(body.heading), sin = Math.sin(body.heading);
    let most = -99;
    for (const [fore, left] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const hit = querySub(sub, body.x + cos * fore * body.spec.len / 2 - sin * left * body.spec.wid / 2,
        body.y + sin * fore * body.spec.len / 2 + cos * left * body.spec.wid / 2);
      most = Math.max(most, hit.dist - sub.width / 2);
    }
    return most;
  };
  const rows = [`rig ${JSON.stringify(car.spec.aiRig)} hw ${drv.line?.hw} lineHw ${drv.state.path.pts.length}`];
  let last = { throttle: 0, brake: 0 };
  const orig = drv.drive;
  drv.drive = (...args) => { last = orig(...args); return last; };
  let greenAt = -1;
  for (let frame = 0; frame < frames; frame++) {
    window.__rt.step(1);
    if (greenAt < 0 && game.start && game.start.green) greenAt = frame;
    if (greenAt < 0 || frame % 3) continue;
    const prog = car._prog ?? 0;
    if (prog < from || prog > to) continue;
    const st = drv.state, tr = car.trailer;
    const hitch = tr ? Math.atan2(Math.sin(tr.heading - car.heading), Math.cos(tr.heading - car.heading)) * 57.3 : 0;
    rows.push([((frame - greenAt) / 60).toFixed(1), Math.round(prog),
      Math.hypot(car.vx, car.vy).toFixed(1), (st.vT ?? 0).toFixed(1),
      Math.round(st.path.pts[st.i]?.R ?? 0), 'off' + (st.path.pts[st.i]?.off ?? 0).toFixed(1) + (st.dodge ? ' dod' + st.dodge.toFixed(1) : '') + (st.mist ? ' mist' : '') + ' n' + st.path.n + ' wide' + (st.wide ?? '-') + ' atk' + (st.atk ? 1 : 0) + ' lim' + (st.keepMax ?? '-'), signed(car).toFixed(1), tr ? signed(tr).toFixed(1) : '-',
      hitch.toFixed(0), st.steerHold ? (st.steerHold.lineOff + st.steerHold.latT).toFixed(1) + '=' + st.steerHold.lineOff.toFixed(1) + '+' + st.steerHold.latT.toFixed(1) + 'x' + st.steerHold.crossMax.toFixed(1) : '-', (car.delta * 57.3).toFixed(0), (last.throttle ?? 0).toFixed(1), (last.brake ?? 0).toFixed(1), worst(car).toFixed(1), tr ? worst(tr).toFixed(1) : '-'].join(' '));
  }
  return rows;
}
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const level = process.env.LEVEL || 'thruston', sw = process.env.SW || 'on';
  const trailer = process.env.TRAILER || 'curtain';
  const page = await openPage(browser, server.url, level, errors,
    '&skip=world,ground,car&autopilot=1' + (sw === 'on' ? '&aitrailers=1' : '')
    + (process.env.EXTRA || ''));
  if (process.env.DBG) await page.evaluate((values) => Object.assign(globalThis, values), Object.fromEntries(process.env.DBG.split(',').map((pair) => { const [key, value] = pair.split('='); return ['__' + key, Number(value)]; })));
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((value) => window.__rt.seed(value), Number(process.env.SEED || 1));
  await page.evaluate(launchLevel, [level, { car: 'scanyah-r450', ai: Number(process.env.AI || 5), diff: 2, aiCars: process.env.AICARS || 'same',
    traffic: 0, ...(trailer !== 'curtain' ? { trailer } : {}) }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => window.__rt.step(5));
  const rows = await page.evaluate(trace, [Number(process.env.RUN_S || 60) * 60,
    Number(process.env.RIG || 1), Number(process.env.FROM || 0), Number(process.env.TO || 9999)]);
  console.log('t prog v vPlan R cabLat trLat hitch aimLat delta thr brk cabOff trOff');
  console.log(rows.join('\n'));
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally { await browser.close(); server.stop?.(); }
