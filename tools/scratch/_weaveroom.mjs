// _weaveroom.mjs - HOW FAR A DRUNK DRIVER REALLY SWINGS (scratch): the traffic run as
// tools/drunkcheck.mjs runs it; per level and lane, the swing asked for each way and what is left
// after the fair limits (the edge, a car alongside). DRUNK2=1 node tools/scratch/_weaveroom.mjs
import { makeCar } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import * as H from '../../src/highway.ts';
import { createTraffic } from '../../src/traffic.ts';
import { trafficStyleOf } from '../../src/ai/trafficStyle.ts';
import { weaveOff, shoulderOverrun } from '../../src/ai/trafficQuirk.ts';
import { geo } from '../../src/ai/trafficCtx.ts';
H.addHighwayLevel();
const dt = 1 / 30, SECS = +(process.env.SECS || 90), SPEED = 100 / 3.6;
const PRESETS = (process.env.PRESETS || 'motorway,dual,walled').split(',');
for (const preset of PRESETS) for (const level of ['slight', 'very']) {
  const rows = new Map();
  for (const seed of [1, 2, 3]) {
    let state = seed * 7919; const rnd = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
    const lv = H.createHighway(4242 + seed, preset); lv.id = `wr-${preset}-${seed}-${level}`; L.LEVELS.push(lv); L.setLevel(lv.id);
    const centres = H.laneGeo(lv._cfg).centres, me = makeCar('saloon-rwd'), base = trafficStyleOf('Ddrift');
    const style = { ...base, driving: { ...base.driving, driftShare: 0.5, wobbleShare: 0, drunkMix: level === 'slight' ? [1, 0, 0] : [0, 1, 0] } };
    const tr = createTraffic({ rnd }); let pS = H.roadFrame(lv, lv.spawn.x, lv.spawn.y, null).s;
    const pOff = centres[Math.floor(centres.length / 2)];
    const place = () => { const pose = H.roadPose(lv, pS, pOff); Object.assign(me, { x: pose.x, y: pose.y, heading: pose.h, vx: Math.cos(pose.h) * SPEED, vy: Math.sin(pose.h) * SPEED }); };
    place(); H.stepHighway(lv, me); tr.reset(lv, 1, style);
    const cfg = lv._cfg, geom = geo({ level: lv });
    for (let t = 0; t < SECS; t += dt) {
      pS += SPEED * dt; place(); H.stepHighway(lv, me);
      tr.step(dt, { player: me, others: [], visible: (x, y, s) => s - pS > -35 && s - pS < 100 });
      const ents = tr.list.filter((slot) => !slot.parked).map((slot) => ({ car: slot.car, s: slot.s, off: slot.off, v: 0 }));
      const env = { ents, minOff: -geom.hw + cfg.shoulder + 1, maxOff: geom.ownR - 1, overrun: shoulderOverrun?.(cfg.shoulder) };
      for (const slot of tr.list) { const quirk = slot.quirk;
        if (!quirk || quirk.kind !== 'drift' || slot.parked || (slot.dir ?? 1) < 0 || slot.laneT !== slot.lane) continue;
        const ask = level === 'very' ? quirk.width * Math.sin(quirk.angle) : quirk.width * Math.sin(2 * Math.PI * quirk.clock / quirk.period + quirk.phase);
        const got = weaveOff(slot, env), edge = weaveOff(slot, { ...env, ents: [] });
        const row = rows.get(slot.lane) ?? rows.set(slot.lane, { n: 0, askL: 0, askR: 0, edgeL: 0, edgeR: 0, gotL: 0, gotR: 0, asked: 0, left: 0, real: 0, off: slot.laneOff, laneCount: geom.own.length }).get(slot.lane);
        row.n++; row.askL = Math.min(row.askL, ask); row.askR = Math.max(row.askR, ask);
        row.edgeL = Math.min(row.edgeL, edge); row.edgeR = Math.max(row.edgeR, edge); row.gotL = Math.min(row.gotL, got); row.gotR = Math.max(row.gotR, got);
        row.asked += Math.abs(ask); row.left += Math.abs(got); row.real += Math.abs(slot.off - slot.laneOff) < 4 ? Math.abs(slot.off - slot.laneOff) : 0; } } }
  for (const [lane, row] of [...rows].sort((one, two) => one[0] - two[0])) console.log(preset.padEnd(9), level.padEnd(6), `lane ${lane + 1}/${row.laneCount}`,
    `asked ${row.askL.toFixed(2)}..${row.askR.toFixed(2)}`, `| edge lets ${row.edgeL.toFixed(2)}..${row.edgeR.toFixed(2)}`, `| with cars ${row.gotL.toFixed(2)}..${row.gotR.toFixed(2)}`,
    `| weaving left ${(100 * row.left / row.asked).toFixed(0)} %`, `| mean off line: asked ${(row.asked / row.n).toFixed(2)} ordered ${(row.left / row.n).toFixed(2)} driven ${(row.real / row.n).toFixed(2)} m`, `n ${row.n}`);
}
