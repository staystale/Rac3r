// _liquidaudit.mjs - MEASURE ONLY: how water, oil, fuel and milk behave on the ground today (one
// wear cell of each, the game's own pass and tick rules): passes to clear, what a pass leaves
// ahead, how long each lasts untouched (dry spell, rain), the stain's soak, and the CPU of a pass.
// node tools/scratch/_liquidaudit.mjs   (node only, no browser)
import * as L from '../../src/lab.ts';
import { WEATHER, setWetness, setRain, startWeather } from '../../src/world/weather.ts';
import { notePass } from '../../src/world/pass.ts';
import { stepPuddles } from '../../src/world/puddles.ts';
import { stepOil, spillOil } from '../../src/world/oil.ts';
import { wearMap, getCell, wearKey, WEAR_CELL } from '../../src/world/wear.ts';
import { isStain } from '../../src/world/soak.ts';

startWeather({ mode: 'dry', season: 2, seed: 1 });
const setC = (c) => { WEATHER.trackC = c; WEATHER.tempC = c; };
setC(20); setWetness(0); setRain(0);
L.setLevel('sandbox');
const wheel = { vx: 1, vy: 0 };
let clockMs = 0;
const pass = (x, y, tyreC = 18) => {
  notePass(wheel, 0, 0.3, 0);
  return L.recordWearAt(x, y, null, (clockMs += 500), tyreC);
};
const KINDS = ['wet', 'oil', 'fuel', 'milk'];
// a bare ground cell of a base: scan the level
function find(id) {
  for (let gx = -260; gx < 260; gx += WEAR_CELL) for (let gy = -260; gy < 260; gy += WEAR_CELL) {
    L.clearWear();
    const cell = getCell(Math.floor(gx / WEAR_CELL), Math.floor(gy / WEAR_CELL), true);
    if (cell && cell.base === id && !cell.cover && !cell.fixed) return [(cell.cx + 0.5) * WEAR_CELL, (cell.cy + 0.5) * WEAR_CELL];
  }
  return null;
}
function lay(at, kind, gen = 1) {
  L.clearWear();
  if (kind === 'wet') {
    const cell = getCell(Math.floor(at[0] / WEAR_CELL), Math.floor(at[1] / WEAR_CELL), true);
    Object.assign(cell, { cover: 'wet', standing: true, dry: 0, passes: 0, scrub: 0, current: 'wet', orig: cell.base, waterGen: gen });
    return cell;
  }
  spillOil(at[0], at[1], gen, kind);
  return getCell(Math.floor(at[0] / WEAR_CELL), Math.floor(at[1] / WEAR_CELL), true);
}
const fmt = (n) => n.toFixed(2);

console.log('1. PASSES TO CLEAR one cell (cap 60; "left" = cells still covered at the cap; ahead = covered neighbour cells made per cell)');
for (const base of ['tarmac', 'grassShort', 'sand']) {
  const at = find(base);
  if (!at) { console.log('  no', base); continue; }
  for (const kind of KINDS) for (const tyreC of [18, 120]) {
    for (const gen of [1, 3]) {
      let sum = 0, left = 0, ahead = 0, soakNow = 0; const trials = 400;
      for (let k = 0; k < trials; k++) {
        let cell = lay(at, kind, gen);
        let n = 0;
        while (n < 60) {
          cell = getCell(Math.floor(at[0] / WEAR_CELL), Math.floor(at[1] / WEAR_CELL), true);
          if (!cell.cover || (cell.cover !== kind)) break;
          pass(at[0], at[1], tyreC); n++;
        }
        if (n >= 60) left++;
        sum += n;
        for (const [, c] of wearMap) if (c.cover === kind && (c.cx !== cell.cx || c.cy !== cell.cy)) { ahead++; }
        if (isStain(wearMap.get(wearKey(cell.cx, cell.cy)) || cell)) soakNow++;
      }
      console.log(`  ${base.padEnd(10)} ${kind.padEnd(4)} tyre ${String(tyreC).padStart(3)}C gen ${gen}: mean ${fmt(sum / trials)} passes, left ${left}/${trials}, spread cells/trial ${fmt(ahead / trials)}`);
    }
  }
}

console.log('2. UNTOUCHED LIFE of one cell on tarmac, ticks of 1 s (cap 3 h)');
{
  const at = find('tarmac');
  for (const [label, trackC, rain] of [['dry 20C', 20, 0], ['hot 35C', 35, 0], ['cool 8C', 8, 0], ['rain 0.5, 15C', 15, 0.5]]) {
    for (const kind of KINDS) {
      const lives = [];
      for (let k = 0; k < 30; k++) {
        setC(trackC); setWetness(rain ? 0.6 : 0); setRain(rain);
        lay(at, kind);
        let s = 0;
        const key = wearKey(Math.floor(at[0] / WEAR_CELL), Math.floor(at[1] / WEAR_CELL));
        for (; s < 10800; s++) {
          stepPuddles(1); stepOil(1);
          const cell = wearMap.get(key);
          if (!cell || cell.cover !== kind) break;
        }
        lives.push(s);
      }
      lives.sort((a, b) => a - b);
      const mean = lives.reduce((a, b) => a + b, 0) / lives.length;
      console.log(`  ${label.padEnd(14)} ${kind.padEnd(4)}: mean ${(mean / 60).toFixed(1)} min, median ${(lives[15] / 60).toFixed(1)} min${lives[29] >= 10800 ? ' (some capped at 180 min)' : ''}`);
    }
  }
  setC(20); setWetness(0); setRain(0);
}

console.log('3. STAIN SOAK (liquid on soft ground, seconds untouched)');
for (const base of ['sand', 'grassShort', 'mud']) {
  const at = find(base);
  if (!at) { console.log('  no', base); continue; }
  for (const kind of ['oil', 'fuel', 'milk', 'wet']) {
    L.clearWear();
    lay(at, kind);
    let s = 0;
    const key = wearKey(Math.floor(at[0] / WEAR_CELL), Math.floor(at[1] / WEAR_CELL));
    for (; s < 600; s++) { stepOil(1); const c = wearMap.get(key); if (!c || c.cover !== kind) break; }
    const c = wearMap.get(key);
    console.log(`  ${base.padEnd(10)} ${kind.padEnd(4)}: ${c && c.cover === kind ? 'still there at 600 s' + (isStain(c) ? ' (stain)' : '') : 'gone after ' + s + ' s'}${c ? ', base now ' + c.base : ''}`);
  }
}

console.log('4. CPU of one pass over a liquid cell (us, tarmac, 200000 passes)');
{
  const at = find('tarmac');
  for (const kind of KINDS) {
    lay(at, kind, 99);
    const cell = getCell(Math.floor(at[0] / WEAR_CELL), Math.floor(at[1] / WEAR_CELL), true);
    const t0 = performance.now();
    for (let i = 0; i < 200000; i++) { cell.cover = kind; cell.dry = 0; cell.passes = 0; pass(at[0], at[1], 18); }
    console.log(`  ${kind.padEnd(4)}: ${((performance.now() - t0) / 200000 * 1000).toFixed(2)} us`);
  }
}
console.log('5. SURFACE on tarmac: mu, longK, coolK, wetK for each');
for (const kind of KINDS) {
  const s = kind === 'wet' ? L.surfaceOf('tarmac', 'wet', true, 0) : L.surfaceOf('tarmac', kind);
  console.log(`  ${kind.padEnd(4)} mu ${fmt(s.mu)} (dry ${fmt(L.SURFACES.tarmac.mu)}) longK ${fmt(s.longK || 0)} coolK ${fmt(s.coolK || 0)} wetK ${s.wetK} plough ${fmt(s.plough || 0)} mark ${!!s.mark} spray ${!!s.spray}`);
}
process.exit(0);
