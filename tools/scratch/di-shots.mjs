// di-shots.mjs - THE ROAMING TRAFFIC IN THE REAL GAME (?tctraffic): pictures at 844x390 and 390x844
// of cars roaming different roads, parking in different lots, a parked car and a wake and pull-out,
// a car held at a line, plus the frame time with and without the traffic (rAF gaps).
// node tools/scratch/di-shots.mjs <outdir> [maxSeconds] [print=1]   (CHECK_PORT=...; one browser)
// argv[5] = the kinds wanted (comma list; default all), argv[6] = 'wide' or 'tall' to run one size,
// argv[7] = 'noframes' to skip the frame-time runs.
// print=1 writes each picture to stdout as "PNG <name> <base64>" (for a run on the second PC).
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const out = process.argv[2], limitS = +(process.argv[3] || 240), print = process.argv[4] === '1', FRAME_S = 15;
mkdirSync(out, { recursive: true });
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const BASE = '/?pc=1&guide=0&menu=0&tcmap=1&tcpark=1&parkedsys=1&tclicence=1&level=testcentre';
async function open(size, query) {
  const page = await (await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 1 })).newPage();
  const errors = [];
  page.on('pageerror', (err) => { errors.push(err.message); console.log('PAGEERROR', err.message); });
  await page.goto(srv.url + BASE + query);
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.mouse.click(size[0] / 2, size[1] / 2);
  await page.waitForTimeout(2500);
  return { page, errors };
}
const frames = (page) => page.evaluate((seconds) => new Promise((done) => {
  const gaps = []; let last = performance.now(); const end = last + seconds * 1000;
  const tick = (now) => { gaps.push(now - last); last = now; if (now < end) requestAnimationFrame(tick); else { gaps.sort((a, b) => a - b); done({ median: gaps[gaps.length >> 1], p95: gaps[Math.floor(gaps.length * 0.95)], fps: 1000 * gaps.length / (gaps.reduce((s, g) => s + g, 0)) }); } };
  requestAnimationFrame(tick);
}), FRAME_S);
const shoot = async (page, name) => {
  const path = `${out}/${name}.png`;
  await page.screenshot({ path });
  if (print) console.log('PNG', name, readFileSync(path).toString('base64'));
};
const rows = [];
const WANT = process.argv[5] ? process.argv[5].split(',') : null, ONLY = process.argv[6] || '';
for (const [label, query] of process.argv[7] === 'noframes' ? [] : [['off', ''], ['on', '&tctraffic=1']]) {
  const { page, errors } = await open([844, 390], query);
  const res = await frames(page);
  const live = await page.evaluate(() => window.__game.traffic.cars.length);
  rows.push({ label, live, ...res, errors: errors.length });
  console.log('frames', JSON.stringify(rows[rows.length - 1]));
  await page.context().close();
}
for (const size of [[844, 390], [390, 844]].filter((one) => !ONLY || (ONLY === 'wide') === (one[0] > one[1]))) {
  const { page, errors } = await open(size, '&tctraffic=1');
  const tag = `${size[0]}x${size[1]}`;
  const view = () => page.evaluate(() => { const w = window.__game.traffic.roamWorld(); return w ? w.cars.map((c, i) => { const park = c.host.state.park; return { i, x: c.car.x, y: c.car.y, v: Math.hypot(c.car.vx, c.car.vy), hold: c.holding, phase: park ? park.phase : 'ring', lot: park && park.pick ? park.pick.bay.lot : '', kind: park && park.pick ? park.pick.bay.kind : '', leaving: c.isLeaving, bay: c.fromBay, off: !!c.car.engineOff }; }) : []; });
  const look = (a, dy) => page.evaluate(([x, y]) => { const c = window.__game.car; c.x = x; c.y = y; c.vx = c.vy = 0; c.heading = 0; window.__game.renderer.snap(c); }, [a.x, a.y + dy]);
  const taken = new Set(); const t0 = Date.now(); let stagedAt = 0;
  const want = WANT ?? ['drive:1', 'drive:2', 'drive:3', 'park:forward', 'park:reverse', 'park:parallel', 'parked', 'wake', 'pullout', 'giveway'];
  // (a give-way is staged: you stand on a roundabout's circle just before a car's entry, so it holds)
  const stage = () => page.evaluate(() => { const w = window.__game.traffic.roamWorld(), c = window.__game.car; if (!w) return null;
    for (const rc of w.cars) { if (!rc.route || rc.holding) continue; const gate = rc.route.gates.find((g) => g.sense !== 0 && g.stopIdx > rc.at && (g.stopIdx - rc.at) * 1.5 < 40); if (!gate) continue;
      const entry = rc.route.pts[gate.entryIdx], angle = Math.atan2(entry.y - gate.centreY, entry.x - gate.centreX) - gate.sense * 6 / gate.radiusM;
      c.x = gate.centreX + Math.cos(angle) * gate.radiusM; c.y = gate.centreY + Math.sin(angle) * gate.radiusM; c.vx = c.vy = 0; c.heading = angle + gate.sense * Math.PI / 2; window.__game.renderer.snap(c); return { x: rc.car.x, y: rc.car.y }; }
    return null; });
  while (Date.now() - t0 < limitS * 1000 && want.some((k) => !taken.has(k))) {
    const cars = await view();
    for (const a of cars) {
      let kind = null;
      if (a.phase === 'ring' && a.v > 4) { const cell = Math.round(a.x / 120) + ',' + Math.round(a.y / 120); kind = `drive:${[...taken].filter((k) => k.startsWith('drive:')).length + 1}`; if (taken.has('cell:' + cell)) kind = null; else if (kind) taken.add('cell:' + cell); }
      else if ((a.phase === 'in' || a.phase === 'backin') && a.v > 0.3) kind = 'park:' + a.kind;
      else if (a.phase === 'stand' && a.off && !a.leaving && !a.bay) kind = 'parked';
      else if (a.phase === 'stand' && a.leaving) kind = 'wake';
      else if (a.phase === 'back') kind = 'pullout';
      else if (a.hold && a.v < 0.5) kind = 'giveway';
      if (!kind || taken.has(kind) || !want.includes(kind)) continue;
      taken.add(kind);
      await look(a, kind.startsWith('drive') ? 12 : kind === 'giveway' ? 9 : -10);
      await page.waitForTimeout(150);
      await shoot(page, `${tag}-${kind.replace(':', '-')}`);
      console.log('shot', tag, kind, JSON.stringify(a));
    }
    if (want.includes('giveway') && !taken.has('giveway') && Date.now() - t0 > 20000 && Date.now() - stagedAt > 20000) { stagedAt = Date.now(); await stage(); }
    await page.waitForTimeout(250);
  }
  console.log('seen', tag, [...taken].filter((k) => !k.startsWith('cell:')).join(','), 'page errors', errors.length);
  await page.context().close();
}
await browser.close();
srv.stop();
