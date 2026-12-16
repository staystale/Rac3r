// el-count.mjs - HOW MANY ROAM CARS ARE WHERE (worker EL, measure-only). Test Centre 844x390, no throttle, the player
// put at N random road nodes in turn; after SETTLE s count the roaming cars: within 60 m, in view, far (out of view and
// over 60 m), and the "kinematic-eligible" ones (out of view + margin, over NEAR m from the player, on a road leg
// (phase ring/brake, not parking), no other roam car within PAIR m, none of the level's parked cars within PARK m).
// node tools/scratch/el-count.mjs [nodes=40] [settle=1.5]   (ONE browser, nothing else running)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const N = +(process.argv[2] || 40), settle = +(process.argv[3] || 1.5);
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const BASE = '/?pc=1&guide=0&menu=0&tcmap=1&tcpark=1&parkedsys=1&tclicence=1&level=testcentre&tcbusy=1&tcmissions2=1&tcexaminer=1&tcfault=1';
for (const [label, query, share] of [['p50', '', 0.5], ['p100', '&tcrules=1', 1]]) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(srv.url + BASE + query);
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.mouse.click(422, 195);
  await page.waitForTimeout(2000);
  await page.evaluate((s) => { const g = window.__game; g.traffic.startRoam(g.level, s); }, share);
  await page.waitForTimeout(6000);
  const rows = [];
  for (let i = 0; i < N; i++) {
    await page.evaluate((i) => {
      const g = window.__game, w = g.traffic.roamWorld(); const nodes = w.graph.nodes;
      const nd = nodes[(i * 7919 + 13) % nodes.length]; const car = g.car; car.x = nd.x; car.y = nd.y; car.vx = car.vy = 0; car.heading = 0; g.renderer.snap(car);
    }, i);
    await page.waitForTimeout(settle * 1000);
    rows.push(await page.evaluate(() => {
      const g = window.__game, r = g.renderer, w = g.traffic.roamWorld(), c = g.car;
      const cars = w.cars.filter((rc) => !rc.car.engineOff);
      const out = { all: cars.length, d60: 0, view: 0, d45: 0, far60: 0, elig: 0, eligNoPair: 0, parking: 0 };
      const mg = 25;
      for (const rc of cars) {
        const k = rc.car, d = Math.hypot(k.x - c.x, k.y - c.y), sx = r.toScreenX(k.x), sy = r.toScreenY(k.y);
        const inV = sx > -mg && sx < r.W + mg && sy > -mg && sy < r.H + mg; // 25 px margin
        if (d < 60) out.d60++; if (inV) out.view++; if (d < 45) out.d45++; if (!inV && d >= 60) out.far60++;
        const ph = rc.host.state.park?.phase; const onRoad = !ph || ph === 'ring' || ph === 'brake';
        if (!onRoad) out.parking++;
        if (!inV && d > 45 && onRoad) { out.eligNoPair++; if (!cars.some((o) => o !== rc && Math.hypot(o.car.x - k.x, o.car.y - k.y) < 25)) out.elig++; }
      }
      return out;
    }));
  }
  const sum = {}; for (const k of Object.keys(rows[0])) { const v = rows.map((x) => x[k]).sort((a, b) => a - b); sum[k] = { mean: +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1), min: v[0], max: v[v.length - 1] }; }
  console.log(label, JSON.stringify(sum));
  await ctx.close();
}
await browser.close();
srv.stop();
process.exit(0);
