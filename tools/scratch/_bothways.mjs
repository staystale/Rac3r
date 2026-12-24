// _bothways.mjs - THE OTHER WAY'S TRAFFIC AS OURS (?bothways): off and on in turn on the same roads.
// Per road: us a step (median of 1 s blocks, off / on alternated), the other way's kinds, its lane
// changes, touches among all the traffic (same level), and its cars past its own side's limits.
// node tools/scratch/_bothways.mjs   SECS=120 SEEDS=1,2 PRESETS=motorway,dual,walled,canyon DENS=1 HOUR=22 KMH=100
import { makeCar, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import * as H from '../../src/highway.ts';
import { createTraffic } from '../../src/traffic.ts';
import { carContact } from '../../src/contact.ts';
import { sameLevel } from '../../src/world/crossinggeo.ts';
import { trafficStyleOf } from '../../src/ai/trafficStyle.ts';
import { lifeStyle } from '../../src/ai/trafficLife.ts';
import { FIX } from '../../src/core/fixes.ts';
H.addHighwayLevel();
const KMH = +(process.env.KMH || 100), SECS = +(process.env.SECS || 120), DENS = +(process.env.DENS || 1);
FIX.drunk2 = FIX.towing = FIX.towtraffic = true;
const median = (list) => list.sort((low, high) => low - high)[list.length >> 1];
for (const preset of (process.env.PRESETS || 'motorway,interstate,dual,walled,canyon').split(',')) {
  for (const seed of (process.env.SEEDS || '1,2').split(',').map(Number)) {
    const runs = [false, true].map((on) => {
      let roll = 77 + seed;
      const rnd = () => ((roll = (Math.imul(roll, 1664525) + 1013904223) >>> 0) / 4294967296);
      const lv = H.createHighway(4242 + seed * 31, preset); lv.id = `bw-${preset}-${seed}-${on}`; L.LEVELS.push(lv);
      const me = makeCar('saloon-rwd'), tr = createTraffic({ rnd });
      return { on, lv, me, tr, s: null, blocks: [], kinds: {}, changes: 0, starts: 0, crossing: new Set(), gone: {}, touches: 0, theirTouches: 0, over: 0, seen: new Set(), was: new Map() };
    });
    for (const run of runs) {
      L.setLevel(run.lv.id); FIX.bothways = run.on;
      run.s = H.roadFrame(run.lv, run.lv.spawn.x, run.lv.spawn.y, null).s; run.off = H.laneGeo(run.lv._cfg).centres[0];
      const pose = H.roadPose(run.lv, run.s, run.off); Object.assign(run.me, { x: pose.x, y: pose.y, heading: pose.h, vx: 0, vy: 0 });
      H.stepHighway(run.lv, run.me);
      run.tr.reset(run.lv, DENS, lifeStyle(trafficStyleOf(process.env.STYLE || ''), +(process.env.HOUR || 22), 1));
    }
    for (let sec = 0; sec < SECS; sec++) for (const run of sec % 2 ? runs : [...runs].reverse()) {
      const { lv, me, tr } = run, geo = lv._hw.geo; L.setLevel(lv.id); FIX.bothways = run.on;
      let ms = 0;
      for (let step = 0; step < 120; step++) {
        run.s += KMH / 3.6 * DT;
        const pose = H.roadPose(lv, run.s, run.off);
        Object.assign(me, { x: pose.x, y: pose.y, heading: pose.h, vx: Math.cos(pose.h) * KMH / 3.6, vy: Math.sin(pose.h) * KMH / 3.6 });
        run.s += (H.stepHighway(lv, me) || 0) * 0;
        run.s = H.roadFrame(lv, me.x, me.y, null).s;
        const start = performance.now(); tr.step(DT, { player: me, others: [] }); ms += performance.now() - start;
        if (step % 4) continue;
        const theirs = new Set();
        for (const slot of tr.list) {
          if (slot.parked || (slot.dir ?? 1) > 0) continue;
          theirs.add(slot.car); if (slot.car.trailer) theirs.add(slot.car.trailer);
          if (!run.seen.has(slot.car)) { run.seen.add(slot.car);
            const kind = slot.quirk ? slot.quirk.kind + ':' + slot.quirk.level : slot.tow ? 'tow' : slot.rig ? 'rig' : slot.police ? 'police' : slot.quick ? (slot.vWant > 40 ? 'speeder' : 'fast') : 'cruise';
            run.kinds[kind] = (run.kinds[kind] || 0) + 1; }
          const was = run.was.get(slot.car); if (was != null && was !== slot.lane) run.changes++; run.was.set(slot.car, slot.lane);
          // (a lane change begun; how it ended: done, changed its mind, or the car taken off the road)
          if (slot.laneT !== slot.lane) { if (!run.crossing.has(slot.car)) { run.crossing.add(slot.car); run.starts++; } }
          else if (run.crossing.delete(slot.car)) { const how = was !== slot.lane ? 'done' : 'mind changed'; run.gone[how] = (run.gone[how] || 0) + 1; }
          if (slot.off < geo.oppL) run.over++;
        }
        for (const car of run.crossing) if (!theirs.has(car)) { run.crossing.delete(car); run.gone.left = (run.gone.left || 0) + 1; }
        const cars = tr.cars;
        for (let i = 0; i < cars.length; i++) for (let k = i + 1; k < cars.length; k++) {
          if (Math.abs(cars[i].x - cars[k].x) > 15 || cars[i].trailer === cars[k] || cars[k].trailer === cars[i]
            || !sameLevel(cars[i], cars[k]) || !carContact(cars[i], cars[k])) continue;
          run.touches++; if (theirs.has(cars[i]) && theirs.has(cars[k])) { run.theirTouches++;
            if (process.env.DBG) { const say = (car) => { const slot = tr.list.find((each) => each.car === car || each.car.trailer === car); return `s ${(slot.s - run.s).toFixed(0)} off ${slot.off.toFixed(1)} lane ${slot.lane}>${slot.laneT} v ${(slot.vAl * 3.6).toFixed(0)} want ${(slot.vWant * 3.6).toFixed(0)} rig ${!!slot.rig} ${slot.quirk?.level ?? ''} ${slot.car === car ? '' : 'TRAILER'}`; };
              console.log(`   ${preset} ${run.on} t ${sec}: ${say(cars[i])} | ${say(cars[k])}`); } }
        }
      }
      if (sec > 5) run.blocks.push(ms / 120 * 1000);
    }
    for (const run of runs) console.log(`${preset} seed ${seed} ${run.on ? 'ON ' : 'off'}: ${median(run.blocks).toFixed(0)} us a step | other way ${JSON.stringify(run.kinds)} lane changes begun ${run.starts} ${JSON.stringify(run.gone)} | touches ${run.touches}, theirs ${run.theirTouches} | on our side ${run.over}`);
  }
}
