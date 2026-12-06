// crowd level over time at a start: node tools/scratch/_cwstart.mjs <level> [seconds]
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const id = process.argv[2] || 'thruston', secs = Number(process.argv[3] || 14);
const srv = await startServer(); const b = await launchBrowser();
const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&crowdwind=1');
await p.waitForTimeout(1500);
const rows = await p.evaluate(async ([id, secs]) => {
  const sc = await import('/src/game/crowdscene.ts'), st = await import('/src/game/state.ts');
  const cw = await import('/src/audiocrowdwind.ts');
  const out = []; const t0 = performance.now();
  st.shared.started = true;
  window.__game.launch(id, 'hatch-rwd', { ai: 3 });
  while (performance.now() - t0 < secs * 1000) {
    await new Promise(r => setTimeout(r, 250));
    const s = st.game.start;
    out.push({ wall: ((performance.now() - t0) / 1000).toFixed(2), fly: window.__game.renderer.flying, held: !!st.game.raceHeld, on: s.on, t: s.t.toFixed(2), tGreen: s.tGreen, green: s.green,
      mode: st.shared.mode, started: st.shared.started, paused: st.shared.paused, share: sc.stadiumShare().toFixed(2), level: (cw.STADIUM_GAIN * sc.stadiumShare()).toFixed(2), live: cw.crowdWindDebug().crowd.toFixed(2), loaded: cw.crowdWindDebug().loaded });
  }
  return out;
}, [id, secs]);
for (const r of rows) console.log(JSON.stringify(r));
await b.close(); srv.stop();
