// the real game with ?tyreliquid=1: a burst, a puncture, a slow puncture, a radiator burst and an
// oil leak forced on your car, and what the sound code logged / holds; node tools/scratch/_tlgame.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const srv = await startServer(); const b = await launchBrowser();
const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
const errors = []; p.on('pageerror', e => errors.push(e.message));
await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&tyreliquid=1');
await p.mouse.click(400, 200); await p.waitForTimeout(500);
const out = await p.evaluate(async () => {
  const st = await import('/src/game/state.ts'), tp = await import('/src/physics/tyrepressure.ts');
  const eh = await import('/src/physics/engineheat.ts');
  st.shared.started = true; window.__game.launch('thruston', 'hatch-rwd', { ai: 2 });
  await new Promise(r => setTimeout(r, 6000));
  const car = st.game.car, lines = [];
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const log = () => { const d = st.shared.audio.liquidDebug; return JSON.stringify(d.log.slice(-6).map(e => e.kind + ':' + e.level.toFixed(2))) + ' leaks ' + JSON.stringify(d.leaks); };
  tp.startLeak(car, 1, true); await wait(400); lines.push('blowout   ' + log());
  tp.startLeak(car, 2, true, Math.random, true); await wait(400); lines.push('puncture  ' + log());
  tp.startLeak(car, 3, false); await wait(1500); lines.push('slow punct ' + log() + ' tyreP ' + car.tyreP.map(v => v.toFixed(2)).join(','));
  car.engLeak = 1 / 60; car.engWater = 0.8; await wait(1200); lines.push('water leak ' + log());
  car.engLeak = 0; car.oilLeak = 1 / 60; car.engOil = 0.8; await wait(1200); lines.push('oil leak   ' + log());
  car.oilLeak = 0; car.tyreLeak = [0, 0, 0, 0]; await wait(1500); lines.push('all mended ' + log());
  return lines.join('\n') + '\nctx ' + (st.shared.audio.volume);
});
console.log(out); console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await b.close(); srv.stop();
