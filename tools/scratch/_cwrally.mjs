// a rally stage driven by the demo driver: the nearest crowd's distance and the crowd level
// node tools/scratch/_cwrally.mjs <level> [seconds]
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDriver } from '../lib/determinism.mjs';
const id = process.argv[2] || 'stage-ikeaflatpack', secs = Number(process.argv[3] || 60);
const srv = await startServer(); const b = await launchBrowser();
const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&crowdwind=1');
await p.waitForTimeout(1500);
await p.evaluate(async ([id]) => { (await import('/src/game/state.ts')).shared.started = true; window.__game.launch(id, 'hatch-rwd', { ai: 0 }); }, [id]);
await p.waitForTimeout(500);
await p.evaluate(installDriver);
const rows = await p.evaluate(async ([id, secs]) => {
  const sc = await import('/src/game/crowdscene.ts'), st = await import('/src/game/state.ts');
  const cw = await import('/src/audiocrowdwind.ts');
  const out = []; const t0 = performance.now();
  
  while (performance.now() - t0 < secs * 1000) {
    await new Promise(r => setTimeout(r, 200));
    const c = st.game.car, d = sc.crowdDistance(c.x, c.y);
    out.push({ t: ((performance.now() - t0) / 1000).toFixed(1), kmh: (Math.hypot(c.vx, c.vy) * 3.6).toFixed(0), crowdM: isFinite(d) ? d.toFixed(1) : 'none',
      level: cw.rallyCrowdLevel(d).toFixed(3), live: cw.crowdWindDebug().crowd.toFixed(3), wind: cw.crowdWindDebug().wind.toFixed(2) });
  }
  return out;
}, [id, secs]);
for (const r of rows) if (r.level !== '0.000' || Number(r.crowdM) < 60) console.log(JSON.stringify(r));
console.log('rows', rows.length, 'max kmh', Math.max(...rows.map(r => +r.kmh)));
await b.close(); srv.stop();
