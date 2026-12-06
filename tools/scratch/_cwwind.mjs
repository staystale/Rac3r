// a fast car driven by the demo driver: speed and the wind's level; node tools/scratch/_cwwind.mjs [level] [car] [secs]
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDriver } from '../lib/determinism.mjs';
const [id = 'monza', car = 'lambo-awd', secs = '60'] = process.argv.slice(2);
const srv = await startServer(); const b = await launchBrowser();
const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&crowdwind=1');
await p.waitForTimeout(1500);
await p.evaluate(async ([id, car]) => { (await import('/src/game/state.ts')).shared.started = true; window.__game.launch(id, car, { ai: 0 }); }, [id, car]);
await p.waitForTimeout(500);
await p.evaluate(installDriver);
const rows = await p.evaluate(async (secs) => {
  const st = await import('/src/game/state.ts'), cw = await import('/src/audiocrowdwind.ts');
  const out = []; const t0 = performance.now();
  while (performance.now() - t0 < secs * 1000) {
    await new Promise(r => setTimeout(r, 500));
    const c = st.game.car, v = Math.hypot(c.vx, c.vy), d = cw.crowdWindDebug();
    out.push({ t: ((performance.now() - t0) / 1000).toFixed(1), kmh: +(v * 3.6).toFixed(0), wind: +d.wind.toFixed(3), rate: +d.rate.toFixed(3), pure: +cw.windLevel(v).toFixed(3) });
  }
  return out;
}, Number(secs));
let best = null; for (const r of rows) { if (!best || r.kmh > best.kmh) best = r; }
for (const r of rows.filter((_, i) => i % 4 === 0)) console.log(JSON.stringify(r));
console.log('top', JSON.stringify(best));
await b.close(); srv.stop();
