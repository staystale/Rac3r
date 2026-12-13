// _aisteerfield.mjs - ?aisteer PROOF TABLE: aifieldcheck (node only, full contact) over a list of levels x seeds, run in
// parallel with the Math.random seeded per run (tools/scratch/_seedrandom.mjs: both sides draw the same wear / debris),
// one row per level: mean lap, off-road car-s, contact s / events, start-corner touches (the first 8 s), incidents (well
// off / spin / big hit / put-back), resets. Set AISTEER=1 in the environment for the switch ON.
// node tools/scratch/_aisteerfield.mjs [diff] [laps] [seeds]    LEVELS="thruston:hatch-rwd,knobhill:rally-4x4" to choose
import { execFile } from 'node:child_process';
const [d = '2', laps = '3', seedList = '7,3,11'] = process.argv.slice(2);
const levels = (process.env.LEVELS || 'thruston:hatch-rwd,pembreezy:hatch-rwd,pembreezyrx:rally-4x4,dongington:hatch-rwd,naffcar:naffcar,spikes-peak:rally-4x4,stage-sahara-sandpants:rally-4x4').split(',').map((s) => s.split(':'));
const runs = []; for (const [lv, car] of levels) for (const s of seedList.split(',')) runs.push([lv, car, s]);
const tool = process.env.RALLY_TOOL ? 'tools/scratch/_aifieldrally.mjs' : 'tools/aifieldcheck.mjs';
const one = ([lv, car, s]) => new Promise((res) => execFile('node', ['--import', './tools/scratch/_seedrandom.mjs', lv.startsWith('stage-') || car.includes('4x4') ? 'tools/scratch/_aifieldrally.mjs' : tool, lv, car, d, '6', s, laps],
  { maxBuffer: 1e7, env: { ...process.env, RANDOM_SEED: s } }, (e, out) => res({ lv, car, s, out: out || String(e) })));
const outs = []; const par = +(process.env.PAR || 4);
for (let i = 0; i < runs.length; i += par) outs.push(...await Promise.all(runs.slice(i, i + par).map(one)));
const rows = {};
for (const { lv, car, out } of outs) {
  const R = rows[lv + ' ' + car] ||= { n: 0, lapSum: 0, laps: 0, off: 0, contact: 0, events: 0, start: 0, inc: 0, off4: 0, spin: 0, hit: 0, put: 0, resets: 0, fail: 0, edge: 0, edgeAvoid: 0, edgeBeside: 0 };
  const lines = out.split('\n'), head = lines[0]; if (!/INCIDENTS/.test(head)) { R.fail++; continue; }
  R.n++; R.contact += +(head.match(/contact ([\d.]+) s/) || [0, 0])[1]; R.events += +(head.match(/in (\d+) events/) || [0, 0])[1];
  const k = JSON.parse((head.match(/\((\{.*?\})\)/) || [0, '{"start":0}'])[1]); R.start += k.start || 0;
  { const q = head.match(/EDGE-RETURN s ([\d.]+) avoiding ([\d.]+) beside ([\d.]+)/); if (q) { R.edge += +q[1]; R.edgeAvoid += +q[2]; R.edgeBeside += +q[3]; } }
  const m = head.match(/INCIDENTS (\d+) (\{.*?\})/); R.inc += +m[1]; const ik = JSON.parse(m[2]); R.off4 += ik.off; R.spin += ik.spin; R.hit += ik.hit; R.put += ik.reset;
  for (const l of lines.slice(1)) { R.resets += +(l.match(/resets (\d+)/) || [0, 0])[1]; R.off += +(l.match(/off ([\d.]+) s/) || [0, 0])[1];
    const lp = l.match(/laps \d+ \[([^\]]*)\]/); if (lp && lp[1]) for (const x of lp[1].split(',').map(Number)) { R.lapSum += x; R.laps++; } }
}
console.log(`AISTEER=${process.env.AISTEER || 0} diff ${d} laps ${laps} seeds ${seedList}`);
console.log('level car | mean lap s | off-road car-s | contact s / events | start touches | incidents (offWell spin hit putback) | resets | failed runs | edge-return s (while avoiding / car beside)');
for (const [key, R] of Object.entries(rows)) console.log(`${key.padEnd(34)} | ${(R.lapSum / Math.max(1, R.laps)).toFixed(2)} (${R.laps}) | ${R.off.toFixed(0)} | ${R.contact.toFixed(1)} / ${R.events} | ${R.start} | ${R.inc} (${R.off4} ${R.spin} ${R.hit} ${R.put}) | ${R.resets} | ${R.fail} | ${R.edge.toFixed(0)} (${R.edgeAvoid.toFixed(1)} / ${R.edgeBeside.toFixed(1)})`);
