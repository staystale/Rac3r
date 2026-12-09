// trafficcheck.mjs — HIGHWAY TRAFFIC (src/traffic.ts), headless. A SCRIPTED player (kinematic: placed on its lane each step, so the
// test is about the traffic, not a driver) runs phases: FAST (140 km/h, outer lane), SLOW (70 km/h, left lane: traffic passes it),
// STOPPED on the hard shoulder, then FAST again. Measures, per preset and density: traffic-on-traffic CONTACTS (they must not crash
// into each other), cars POPPING IN / OUT inside the view, traffic off the carriageway, lane changes, recycles, and the step cost.
// node tools/trafficcheck.mjs [density 0..1.5] [seconds per phase]
// TWOWAY=1 (?twoway=1): Deaf Valley's single carriageway both ways too.
// The other way's traffic too (the other carriageway): per phase how many
// of it are live, how fast, and whether it keeps to its side (beyond geo.oppL)
import { makeCar, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import * as H from '../../src/highway.ts';
import { createTraffic } from '../../src/traffic.ts';
import { carContact } from '../../src/contact.ts';
// the levels importing these modules used to add (task 078 made it explicit)
H.addHighwayLevel();
const DENS = +(process.argv[2] || 1), PH = +(process.argv[3] || 60);
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fails++; };
// the VIEW, as main.ts gives it: the treadmill camera puts you ~3/4 down the screen. Worst case = zoomed right out in portrait
// (ZOOM_MIN 0.3 x 22 px/m on 844 px = 128 m tall): ~100 m ahead, ~35 m behind, +-30 m sideways
const VIEW_AHEAD = 100, VIEW_BEHIND = 35, VIEW_SIDE = 30;
for (const preset of [...(process.env.PRESET ? [process.env.PRESET] : ['motorway', 'interstate', 'dual', 'walled']),
  ...(process.env.TWOWAY === '1' ? ['canyon'] : [])]) {
  let s0 = 4242 + preset.length * 7; let r = s0; const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
  const lv = H.createHighway(s0, preset); lv.id = 'tf-' + preset; L.LEVELS.push(lv); L.setLevel(lv.id);
  const geo = H.laneGeo(lv._cfg), C = geo.centres, me = makeCar('saloon-rwd');
  const tr = createTraffic({ rnd });
  let pS = H.roadFrame(lv, lv.spawn.x, lv.spawn.y, null).s, pOff = C[0], pV = 0;
  const place = () => { const p = H.roadPose(lv, pS, pOff); me.x = p.x; me.y = p.y; me.heading = p.h; me.vx = Math.cos(p.h) * pV; me.vy = Math.sin(p.h) * pV; };
  place(); H.stepHighway(lv, me); tr.reset(lv, DENS);
  const vis = (x, y, s) => { const ds = s - pS; if (ds < -VIEW_BEHIND || ds > VIEW_AHEAD) return false; const f = H.roadFrame(lv, x, y, s); return !f || Math.abs(f.off - pOff) < VIEW_SIDE; };
  const inView = (c) => { const f = H.roadFrame(lv, c.x, c.y, c._tS); c._tS = f && f.s; return f && vis(c.x, c.y, f.s); };
  let theirSide = 0, theirSteps = 0, theirV = 0;
  let contacts = 0, contactCars = new Set(), popIn = 0, popOut = 0, offRoad = 0, lanes = 0, ms = 0, n = 0, minLive = Infinity, maxLive = 0, vSum = 0, vN = 0, wrecks = 0;
  let prev = new Map(tr.cars.map((c) => [c, inView(c)]));
  const phases = [['fast', 140 / 3.6, C.length - 1], ['slow', 70 / 3.6, 0], ['stopped', 0, -1], ['fast again', 140 / 3.6, C.length - 1]];
  for (const [name, v, lane] of phases) {
    const target = lane < 0 ? -geo.hw + lv._cfg.shoulder / 2 : C[lane];
    for (let t = 0; t < PH; t += PHYSICS_STEP_SECONDS) {
      // the player: speed + lane eased in (a lane change over ~2 s), then placed
      pV += Math.max(-6 * PHYSICS_STEP_SECONDS, Math.min(4 * PHYSICS_STEP_SECONDS, v - pV)); pOff += Math.max(-1.8 * PHYSICS_STEP_SECONDS, Math.min(1.8 * PHYSICS_STEP_SECONDS, target - pOff)); pS += pV * PHYSICS_STEP_SECONDS; place();
      const ds = H.stepHighway(lv, me);
      const t0 = performance.now(); tr.step(PHYSICS_STEP_SECONDS, { player: me, others: [], visible: vis }); ms += performance.now() - t0; n++;
      // traffic vs traffic (resolved, as main.ts does with carContacts) — every touch counted
      const cs = tr.cars;
      for (const q of tr.list) { const tl = q.rig && q.car.trailer; if (tl && !tl._seen && tl.load && (tl.load.lost || tl.load.broken)) { tl._seen = 1; console.log('LOADLOST', name, t.toFixed(1), tl.spec.cargo, 'rig s', (q.s - pS).toFixed(1), 'off', q.off.toFixed(1), 'v', (q.vAl * 3.6).toFixed(0), 'phys', q.phys, 'kin', q.kin, 'dmg', JSON.stringify(tl.dmg && tl.dmg.map((d) => +d.toFixed(2))), 'roll', tl.roll && tl.roll.phase, 'tractor dmg', q.car.dmg.map((d) => +d.toFixed(2)).join(',')); const near = tr.list.filter((o) => o !== q && !o.parked && Math.abs(o.s - q.s) < 30 && Math.abs(o.off - q.off) < 8).map((o) => (o.rig ? 'RIG' : 'car') + ' ds' + (o.s - q.s).toFixed(1) + ' off' + o.off.toFixed(1) + ' v' + (o.vAl * 3.6).toFixed(0)); console.log('  near', near.join(' | ')); } }
      for (let i = 0; i < cs.length; i++) for (let k = i + 1; k < cs.length; k++) if (cs[i].trailer !== cs[k] && cs[k].trailer !== cs[i] && carContact(cs[i], cs[k])) { contacts++;
        { const who = (c) => { const o = tr.list.find((q) => q.car === c); if (o) return (o.rig ? 'RIG' : 'car') + ' s' + (o.s - pS).toFixed(1) + ' off' + o.off.toFixed(1) + ' v' + (o.vAl * 3.6).toFixed(0) + ' kin' + !!o.kin; const t2 = tr.list.find((q) => q.car.trailer === c); if (!t2 && !globalThis.O) { globalThis.O = 1; const all = tr.list.filter((q) => q.rig); console.log('ORPHAN', c.spec.id, c.x.toFixed(0), c.y.toFixed(0), 'parkedRigs', all.map((q) => q.parked + ':' + (q.car.trailer === c) + ':' + !!q.car.trailer + ':' + q.car.spec.id).join(',')); } return t2 ? 'TRL of ' + (t2.s - pS).toFixed(1) + ' off' + t2.off.toFixed(1) + ' hd' + (c.heading - t2.car.heading).toFixed(2) + ' phys' + t2.phys : 'ORPHAN'; };
          const key = who(cs[i]).split(' ')[0] + '-' + who(cs[k]).split(' ')[0]; if (key === 'ORPHAN-ORPHAN' && !globalThis.P) { globalThis.P = 1; const d = (c) => c.spec.id + ' x' + c.x.toFixed(1) + ' y' + c.y.toFixed(1) + ' hd' + c.heading.toFixed(2) + ' trailer:' + (c.trailer ? c.trailer.spec.id : c.trailer) + ' pinned:' + c.pinned + ' v' + Math.hypot(c.vx, c.vy).toFixed(1); console.log('PAIR', d(cs[i]), '||', d(cs[k])); }
          if (key === 'car-car') console.log('   RIGSNEAR', tr.list.filter((q) => q.rig && !q.parked).map((q) => 's' + (q.s - pS).toFixed(0) + ' off' + q.off.toFixed(1) + ' v' + (q.vAl * 3.6).toFixed(0)).join(' | '), '| cars lane ahead', tr.list.filter((q) => !q.parked && Math.abs(q.off - tr.list.find((z) => z.car === cs[i]).off) < 2 && q.s > tr.list.find((z) => z.car === cs[i]).s && q.s < tr.list.find((z) => z.car === cs[i]).s + 80).map((q) => (q.rig ? 'RIG' : 'car') + ' ds' + (q.s - tr.list.find((z) => z.car === cs[i]).s).toFixed(0) + ' v' + (q.vAl * 3.6).toFixed(0)).join(' ')); (globalThis.K ||= {})[key] = (globalThis.K[key] || 0) + 1;
          if (!globalThis.F) globalThis.F = {}; if (!globalThis.F[key] || contacts % 400 === 1) { globalThis.F[key] = 1; console.log('    ' + name + ' t' + t.toFixed(1) + ' ' + who(cs[i]) + ' | ' + who(cs[k])); } }
        contactCars.add(cs[i]); contactCars.add(cs[k]); }
      minLive = Math.min(minLive, cs.length); maxLive = Math.max(maxLive, cs.length);
      const now = new Map();
      for (const c of cs) { const iv = inView(c); now.set(c, iv); if (!prev.has(c) && iv) popIn++; }
      for (const [c, iv] of prev) if (!now.has(c) && iv) popOut++;
      prev = now;
      for (const tt of tr.list) if (!tt.parked && (tt.dir ?? 1) < 0) { theirSteps++; theirV += tt.vAl; if (tt.off < geo.oppL) theirSide++; }
      for (const tt of tr.list) if (!tt.parked) { if (Math.abs(tt.off) > geo.hw + 0.3) { offRoad++; if (process.env.TFDBG && !tt._dbgOff) { tt._dbgOff = 1; console.log(`    OFF ${name} t ${t.toFixed(1)}: s ${(tt.s - pS).toFixed(1)} off ${tt.off.toFixed(2)} laneOff ${tt.laneOff.toFixed(2)} lane ${tt.lane}->${tt.laneT} v ${(tt.vAl * 3.6).toFixed(0)} phys ${tt.phys} kin ${tt.kin} wreck ${tt.wreck} heading-err ${(Math.atan2(tt.car.vy, tt.car.vx) * 57.3).toFixed(0)} | player off ${pOff.toFixed(2)}`); } }
        if (tt.wreck) { wrecks++; if (process.env.TFDBG && !tt._dbgW) { tt._dbgW = 1; console.log(`    WRECK ${name} t ${t.toFixed(1)}: s ${(tt.s - pS).toFixed(1)} off ${tt.off.toFixed(2)} dmg ${tt.car.dmg.map((d) => d.toFixed(2))} roll ${!!(tt.car.roll && tt.car.roll.phase !== 'none')} v ${(Math.hypot(tt.car.vx, tt.car.vy) * 3.6).toFixed(0)}`); } } vSum += Math.hypot(tt.car.vx, tt.car.vy); vN++; }
      if (Math.round(t / PHYSICS_STEP_SECONDS) % 120 === 0) lanes = tr.list.reduce((a, tt) => a + (tt.laneT !== tt.lane ? 1 : 0), lanes);
    }
    const st = tr.stats();
    const theirs = tr.list.filter((tt) => !tt.parked && (tt.dir ?? 1) < 0).length;
    console.log(`  ${preset} after ${name}: the other way's live ${theirs}, avg ${(theirV / Math.max(1, theirSteps) * 3.6).toFixed(0)} km/h, car-steps on our side ${theirSide}`);
    console.log(`  ${preset} after ${name}: live ${st.live}/${st.want}, placed ${st.placed}, recycled ${st.recycled}, forced in view ${st.visHits} | contacts so far ${contacts} (${contactCars.size} cars)`);
  }
  const st = tr.stats();
  console.log(`${preset} @ density ${DENS}: ${C.length} lanes, ${st.want} cars | live ${minLive}-${maxLive} | avg traffic speed ${(vSum / Math.max(1, vN) * 3.6).toFixed(0)} km/h | lane-change samples ${lanes} | ${(ms / n * 1000).toFixed(0)} us/step`);
  console.log('KINDS', preset, JSON.stringify(globalThis.K)); globalThis.K = {}; globalThis.P = 0;
  check(contacts === 0, `${preset}: traffic never hits traffic (${contacts} contact steps, ${contactCars.size} cars)`);
  check(popIn === 0 && popOut === 0, `${preset}: no car appears / vanishes in view (in ${popIn}, out ${popOut})`);
  check(offRoad === 0, `${preset}: traffic stays on the carriageway (${offRoad} car-steps off)`);
  check(wrecks === 0, `${preset}: no traffic wrecked itself (${wrecks} car-steps)`);
  check(st.recycled > 10, `${preset}: cars recycled (${st.recycled})`);
  // (a single carriageway's traffic has one lane its way)
  if (lv._hw.geo.own.length > 1) check(lanes > 0, `${preset}: lane changes happen (${lanes} samples)`);
  check(theirSteps > 0 && theirSide === 0, `${preset}: the other way's traffic runs, on its own side (${theirSteps} car-steps, ${theirSide} on ours)`);
  check(ms / n < 0.25, `${preset}: step cost ${(ms / n * 1000).toFixed(0)} us`);
}
console.log(fails ? `\n${fails} FAIL(S)` : '\nALL OK');
if (fails) process.exitCode = 1;
