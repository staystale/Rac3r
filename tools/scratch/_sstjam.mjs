// _sstjam.mjs - a CORNER'S JAM: a field races a level and the seconds the cars stand still (under 1.5 m/s) inside a box round the
// corner are counted, per car and all together, plus the most cars in the box at one time. The race clock must be 5 s past the green.
//   CAR=stadyum-sst1 EXTRA="&sst1=1&sst2=1" NORAMPS=1 CLASS=1 BOX=44,67,-32,22 CHECK_PORT=8095 node tools/scratch/_sstjam.mjs <level> [ai=9] [seconds=150]
//   NORAMPS=1: the level's SST ramps (6 m x 8 m) taken off before the start (the same level without ramps)
//   CLASS=1: the AI field dealt from your class (else the same car as yours)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const level = process.argv[2] || 'sst-wobbly', AI = Number(process.argv[3] || 9), SECONDS = Number(process.argv[4] || 150);
const CAR = process.env.CAR || 'stadyum-sst1', BOX = (process.env.BOX || '44,67,-32,22').split(',').map(Number);
const srv = await startServer(); const browser = await launchBrowser();
try {
  for (const seed of [1, 2]) {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&sst=1${process.env.EXTRA || ''}&seed=${seed}&level=${level}&car=${CAR}`);
    await page.waitForFunction(() => window.__game && window.__game.car, null, { timeout: 60000 });
    await page.evaluate(([id, ai, car, noRamps, isClass]) => {
      const g = window.__game;
      if (noRamps) g.level.bumps = g.level.bumps.filter((bump) => !(bump.kind === 'ramp' && bump.len === 6 && bump.wid === 8));
      g.launch(id, car, { ai, laps: 3, diff: 3, ...(isClass ? { aiCars: 'class' } : {}) });
      if (noRamps) g.level.bumps = g.level.bumps.filter((bump) => !(bump.kind === 'ramp' && bump.len === 6 && bump.wid === 8));
      g.setAutopilot && g.setAutopilot(true);
    }, [level, AI, CAR, !!process.env.NORAMPS, !!process.env.CLASS]);
    await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
    await page.evaluate((box) => {
      const stat = window.__jam = { rows: [], peak: 0, boxS: 0, bumps: window.__game.level.bumps.filter((b) => b.kind === 'ramp' && b.len === 6).length };
      setInterval(() => {
        const g = window.__game, cars = [g.car, ...(g.ai || []).map((e) => e.car)];
        if (!g.start || !g.start.green || g.start.t - g.start.tGreen < 5) return;
        let inBox = 0;
        cars.forEach((car, i) => {
          const row = stat.rows[i] ??= { stuck: 0, inBox: 0 };
          const isIn = car.x > box[0] && car.x < box[1] && car.y > box[2] && car.y < box[3];
          if (!isIn) return;
          inBox++;
          row.inBox += 0.25;
          if (Math.hypot(car.vx, car.vy) < 1.5) row.stuck += 0.25;
          if (row.stuck >= 3 && !stat.snap) {
            const near = (g.level.cones || []).filter((c) => Math.hypot(c.x - car.x, c.y - car.y) < 7).map((c) => c.kind + '@' + c.x.toFixed(0) + ',' + c.y.toFixed(0)).slice(0, 8);
            stat.snap = { t: g.start.t.toFixed(0), car: car.spec.id + ' (' + car.x.toFixed(1) + ',' + car.y.toFixed(1) + ') h' + car.heading.toFixed(2), all: cars.map((c) => String(c.spec.id).slice(-4) + ' (' + c.x.toFixed(0) + ',' + c.y.toFixed(0) + ') v' + Math.hypot(c.vx, c.vy).toFixed(1)).join('; '), near };
          }
        });
        stat.peak = Math.max(stat.peak, inBox);
        stat.boxS += inBox ? 0.25 : 0;
      }, 250);
    }, BOX);
    await page.waitForTimeout(SECONDS * 1000);
    const out = await page.evaluate(() => window.__jam);
    const total = out.rows.reduce((sum, row) => sum + row.stuck, 0), inBox = out.rows.reduce((sum, row) => sum + row.inBox, 0);
    console.log(`${level}${process.env.NORAMPS ? ' (no ramps)' : ''} ${CAR} x${AI + 1}${process.env.CLASS ? ' class' : ''} seed ${seed}: ramps ${out.bumps}, stuck ${total.toFixed(1)} car-s of ${inBox.toFixed(1)} car-s in the box, worst car ${Math.max(...out.rows.map((r) => r.stuck)).toFixed(1)} s, most cars at once ${out.peak}, errors ${errs.length}`);
    if (out.snap) console.log(`   first stuck car at t ${out.snap.t}: ${out.snap.car}; cones near: ${out.snap.near.join(' ')}; field: ${out.snap.all}`);
    await page.close();
  }
} finally { await browser.close(); srv.stop(); }
