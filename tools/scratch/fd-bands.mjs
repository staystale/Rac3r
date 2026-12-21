// fd-bands.mjs - round 4: per skill band lap time and incidents, and what the incidents are, from the
// INC_OUT logs of fd-fieldcheck: node fd-bands.mjs <dir> <name,name,...> <d>   (files dir/fd-inc-NAME-dD.jsonl)
// bands: terciles of the skill of all the cars in the rows; lap time = mean of a car's laps after its first,
// as % of the level's mean lap over the first row (the base); incidents per car per race;
// WHAT: a spin / well-off / hit "recovers" unless the same car is put back within 15 s after
import { readFileSync, existsSync } from 'node:fs';
const [dir, names, d] = [process.argv[2], (process.argv[3] || '').split(','), process.argv[4] || '4'];
const rows = {};
for (const n of names) { const f = `${dir}/fd-inc-${n}-d${d}.jsonl`; rows[n] = existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map(JSON.parse) : []; }
const cars = Object.values(rows).flat().filter((r) => r.kind === 'car').map((r) => r.skill).sort((a, b) => a - b);
const cut = [cars[Math.floor(cars.length / 3)], cars[Math.floor(2 * cars.length / 3)]];
const band = (s) => (s < cut[0] ? 0 : s < cut[1] ? 1 : 2), BN = ['low', 'mid', 'high'];
const meanLap = (r) => { const l = r.laps.length > 2 ? r.laps.slice(1) : r.laps; return l.length ? l.reduce((a, b) => a + b, 0) / l.length : NaN; };
const ref = {}; for (const r of rows[names[0]].filter((x) => x.kind === 'car')) { const m = meanLap(r); if (m) (ref[r.lv] ||= []).push(m); }
for (const k in ref) ref[k] = ref[k].reduce((a, b) => a + b, 0) / ref[k].length;
console.log(`d${d} skill bands: low < ${cut[0]}, mid < ${cut[1]}, high`);
const lapOf = {};
for (const n of names) {
  const cs = rows[n].filter((r) => r.kind === 'car'), races = new Set(cs.map((r) => r.lv + r.seed)).size || 1;
  const out = [`${n.padEnd(7)}`];
  for (let b = 0; b < 3; b++) {
    const mine = cs.filter((r) => band(r.skill) === b), laps = mine.map((r) => meanLap(r) / ref[r.lv]).filter(Number.isFinite);
    const lap = laps.reduce((a, c) => a + c, 0) / (laps.length || 1) * 100; lapOf[n + b] = lap;
    // incidents of those cars
    const id = new Set(mine.map((r) => r.lv + '|' + r.seed + '|' + r.car));
    const ev = rows[n].filter((r) => r.kind !== 'car' && r.kind !== 'reset' && id.has(r.lv + '|' + r.seed + '|' + r.car));
    const resets = rows[n].filter((r) => r.kind === 'reset' && id.has(r.lv + '|' + r.seed + '|' + r.car)).length;
    out.push(`${BN[b]}: ${mine.length} cars lap ${lap.toFixed(2)} % (${(lap - (lapOf[names[0] + b] ?? lap)).toFixed(2)}) inc/car ${((ev.length + resets) / (mine.length || 1)).toFixed(2)}`);
  }
  console.log(out.join(' | '));
}
console.log('WHAT the incidents are (all cars; recovers = no put-back of that car within 15 s):');
for (const n of names) {
  const all = rows[n], resets = all.filter((r) => r.kind === 'reset'), put = (r) => resets.some((x) => x.lv === r.lv && x.seed === r.seed && x.car === r.car && x.t >= r.t && x.t - r.t <= 15);
  const cell = (list) => `${list.length} (${list.filter(put).length} put back)`;
  const sp = all.filter((r) => r.kind === 'spin'), off = all.filter((r) => r.kind === 'off');
  const hits = all.filter((r) => r.kind === 'hit'), hardHit = hits.filter((r) => r.closing >= 10);
  const seen = new Set(), stuck = resets.filter((r) => !all.some((x) => x.kind !== 'reset' && x.kind !== 'car' && x.lv === r.lv && x.seed === r.seed && x.car === r.car && r.t >= x.t && r.t - x.t <= 15));
  console.log(`${n.padEnd(7)} spins ${cell(sp)} | well-off ${cell(off)} | hits ${hits.length} (closing 6-10 ${hits.length - hardHit.length}, 10+ ${hardHit.length}; the hit car put back ${hits.filter(put).length}) | put-backs ${resets.length} (${stuck.length} with no incident before = stuck)`);
}
console.log('SPREAD by seed (all circuits of one seed summed): incidents off+spin+hit+reset, off-road car-s; min / median / max, then the per-seed list');
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
for (const n of names) {
  const bySeed = {}, offBy = {};
  for (const r of rows[n]) {
    if (r.kind === 'car') offBy[r.seed] = (offBy[r.seed] || 0) + r.off;
    else if (['off', 'spin', 'hit', 'reset'].includes(r.kind)) bySeed[r.seed] = (bySeed[r.seed] || 0) + 1;
  }
  const seeds = Object.keys(offBy), inc = seeds.map((s) => bySeed[s] || 0), off = seeds.map((s) => Math.round(offBy[s]));
  console.log(`${n.padEnd(7)} inc ${Math.min(...inc)} / ${med(inc)} / ${Math.max(...inc)} [${inc.join(' ')}] | off-road ${Math.min(...off)} / ${med(off)} / ${Math.max(...off)} [${off.join(' ')}]`);
}
console.log('LAPS per circuit (mean lap after the first, all cars, s; and the fastest car-lap):');
for (const n of names) {
  const per = {};
  for (const r of rows[n].filter((x) => x.kind === 'car')) { const m = meanLap(r); if (m) (per[r.lv] ||= []).push([m, Math.min(...r.laps.slice(1).concat(r.laps.length < 2 ? r.laps : []))]); }
  console.log(`${n.padEnd(7)} ` + Object.entries(per).map(([lv, l]) => `${lv} ${(l.reduce((a, c) => a + c[0], 0) / l.length).toFixed(1)} (best ${Math.min(...l.map((c) => c[1])).toFixed(1)})`).join(' | '));
}
