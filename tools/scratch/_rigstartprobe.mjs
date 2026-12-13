// _rigstartprobe.mjs - a start's first SECS s with rigs (scratch): per 0.1 s the smallest gap
// between any two bodies (cab, trailer; SAT, negative = overlapping), the pairs that touched, the
// pins broken, plus the green's time. LEVEL=highway|stock-car|... CAR=scanyah-r450 TRAILER=curtain
// AI=5 AICARS=same|class SECS=10 DUMP=1 SHOT=file.png (a picture at SHOT_AT s)
// CHECK_PORT=8178 RAC3R_QUERY="&rigstart=1" node tools/scratch/_rigstartprobe.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const env = process.env, LEVEL_ID = env.LEVEL || 'highway', SECS = +(env.SECS || 10);
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const page = await openPage(browser, server.url, LEVEL_ID, errors, extraQuery());
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(() => window.__rt.seed(1));
  await page.evaluate(launchLevel, [LEVEL_ID, { car: env.CAR || 'scanyah-r450', ai: +(env.AI || 5),
    diff: 2, aiCars: env.AICARS || 'same', traffic: 0, trailer: env.TRAILER || 'curtain' }]);
  await page.waitForTimeout(SETTLE_MS);
  const touched = new Set(), rows = [];
  let shot = false;
  for (let at = 0; at < SECS * 10; at++) {
    const row = await page.evaluate(() => {
      window.__rt.step(6);
      const game = window.__game;
      const bodies = [];
      const all = [{ car: game.car, name: 'P' }, ...game.ai.map((e, i) => ({ car: e.car, name: 'A' + i }))];
      for (const { car, name } of all) {
        bodies.push({ n: name, own: name, x: car.x, y: car.y, h: car.heading, l: car.spec.len, w: car.spec.wid });
        if (car.trailer) bodies.push({ n: name + 't', own: name, x: car.trailer.x, y: car.trailer.y,
          h: car.trailer.heading, l: car.trailer.spec.len, w: car.trailer.spec.wid });
      }
      const sep = (a, b) => {
        let best = -1e9;
        for (const box of [a, b]) for (const ang of [box.h, box.h + Math.PI / 2]) {
          const ax = Math.cos(ang), ay = Math.sin(ang);
          const ext = (o) => Math.abs(Math.cos(o.h) * ax + Math.sin(o.h) * ay) * o.l / 2
            + Math.abs(-Math.sin(o.h) * ax + Math.cos(o.h) * ay) * o.w / 2;
          const d = Math.abs((b.x - a.x) * ax + (b.y - a.y) * ay) - ext(a) - ext(b);
          best = Math.max(best, d);
        }
        return best;
      };
      let min = 1e9, who = '';
      const hit = [];
      for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
        if (bodies[i].own === bodies[j].own) continue;
        const d = sep(bodies[i], bodies[j]);
        if (d < min) { min = d; who = bodies[i].n + '-' + bodies[j].n; }
        if (d < 0) hit.push(bodies[i].n + '-' + bodies[j].n);
      }
      const pins = all.filter(({ car }) => car.trailer && car.trailer.pinFree).length;
      return { t: game.start.t, tg: game.start.tGreen, green: game.start.green, min, who, hit, pins,
        rigs: all.filter(({ car }) => car.trailer).length };
    });
    row.hit.forEach((pair) => touched.add(pair));
    rows.push(row);
    if (env.DUMP) console.log(row.t.toFixed(1), 'min', row.min.toFixed(2), row.who, 'hit', row.hit.join(','), 'pins', row.pins);
    if (env.SHOT && !shot && row.t >= +(env.SHOT_AT || 3)) {
      shot = true;
      await page.screenshot({ path: env.SHOT });
    }
  }
  const mins = rows.reduce((a, b) => (b.min < a.min ? b : a));
  const last = rows[rows.length - 1];
  console.log(`${LEVEL_ID} ${env.AICARS || 'same'} rigs=${last.rigs} tGreen=${last.tg.toFixed(1)} `
    + `minGap=${mins.min.toFixed(2)}m(${mins.who}@${mins.t.toFixed(1)}s) contacts=${touched.size} `
    + `[${[...touched].join(' ')}] pinsBroken=${last.pins}`);
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
