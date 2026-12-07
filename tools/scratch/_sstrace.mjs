// _sstrace.mjs - an AI race on the SST level, both seeds: N trucks, SECONDS of race; per car: laps done, seconds stuck
// (under 1 m/s past the first 15 s), seconds airborne, ramp jumps (air starts), the damage bill. Your car drives itself (autopilot).
//   CHECK_PORT=8095 node tools/scratch/_sstrace.mjs [level] [ai=7] [seconds=170]
import { startServer, launchBrowser } from '../lib/browser.mjs';
const CAR = process.env.CAR || 'effing-tt', level = process.argv[2] || 'sst-lalively', AI = Number(process.argv[3] || 7), SECONDS = Number(process.argv[4] || 170);
const srv = await startServer(); const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  for (const seed of [1, 2]) {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&sst=1${process.env.EXTRA || ''}&seed=${seed}&level=${level}&car=${CAR}`);
    await page.waitForFunction(() => window.__game && window.__game.car, null, { timeout: 60000 });
    await page.evaluate(([id, ai, car]) => { window.__game.launch(id, car, { ai, laps: 3, diff: 3 }); window.__game.setAutopilot && window.__game.setAutopilot(true); }, [level, AI, CAR]);
    await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
    await page.evaluate(() => {
      const state = window.__sstStat = { t: 0, rows: [] };
      const sample = () => {
        const g = window.__game, cars = [{ car: g.car, tag: 'you' }, ...(g.ai || []).map((e, i) => ({ car: e.car, tag: 'ai' + i, e }))];
        state.rows = cars.map((c, i) => {
          const prev = state.rows[i] || { stuck: 0, air: 0, jumps: 0, wasAir: false };
          const speed = Math.hypot(c.car.vx, c.car.vy), isAir = (c.car.air || 0) > 0.05;
          const isStuck = state.t > 15 && speed < 1, cells = prev.cells || {};
          if (isStuck) { const key = Math.round(c.car.x / 10) * 10 + ',' + Math.round(c.car.y / 10) * 10; cells[key] = (cells[key] || 0) + 0.25; }
          return { cells, tag: c.tag, stuck: prev.stuck + (isStuck ? 0.25 : 0), air: prev.air + (isAir ? 0.25 : 0),
            jumps: prev.jumps + (isAir && !prev.wasAir ? 1 : 0), wasAir: isAir, lap: c.e ? c.e.lapDone : undefined, bill: c.car.damage ? Math.round(c.car.damage.bill || 0) : undefined };
        });
        state.t += 0.25;
      };
      setInterval(sample, 250);
    });
    await page.waitForTimeout(SECONDS * 1000);
    const out = await page.evaluate(() => ({ t: window.__sstStat.t, rows: window.__sstStat.rows, lap: window.__game.lap && window.__game.lap.lap }));
    console.log(`seed ${seed}: ${out.t.toFixed(0)} s, errors ${errs.length}`, errs.slice(0, 2).join(' | '));
    for (const row of out.rows) console.log(`  ${row.tag.padEnd(4)} stuck ${row.stuck.toFixed(1)} s${row.stuck > 10 ? ' at ' + Object.entries(row.cells).sort((p, q) => q[1] - p[1]).slice(0, 2).map(([k, v]) => k + ' (' + v + ' s)').join(' ') : ''}, air ${row.air.toFixed(1)} s, jumps ${row.jumps}, laps ${row.lap ?? '-'}, damage ${row.bill ?? '-'}`);
    await page.close();
  }
} finally { await browser.close(); srv.stop(); }
