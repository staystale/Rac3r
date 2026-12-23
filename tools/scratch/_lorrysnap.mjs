// _lorrysnap.mjs - DO A LORRY'S TRAILER SNAP ROUND IN ONE STEP? (owner 12-23: artic trailers on the
// highway "sometimes snap round"). A scripted player drives past the highway traffic (as
// tools/drunkcheck.mjs), the style with many rigs; every step each traffic rig's trailer heading
// is compared with the step before. A jump of more than JUMP_DEG is listed with what the rig was
// doing: real physics now and a step ago (phys), the hitch angle before and after, in view, off
// its pin, rolling, wrecked, lane change. Nothing in the game is changed.
// node tools/scratch/_lorrysnap.mjs   SECS=120 SPEED=110 SEEDS=1,2,3 PRESETS=motorway,dual,walled
import { makeCar, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import * as H from '../../src/highway.ts';
import { createTraffic } from '../../src/traffic.ts';
import { trafficStyleOf } from '../../src/ai/trafficStyle.ts';
import { stepRigTrailer } from '../../src/game/rigstep.ts';
H.addHighwayLevel();

const SECS = +(process.env.SECS || 120), SPEED = +(process.env.SPEED || 110) / 3.6;
const SEEDS = (process.env.SEEDS || '1,2,3').split(',').map(Number);
const PRESETS = (process.env.PRESETS || 'motorway,dual,walled').split(',');
const STYLE = process.env.STYLE || 'Mrig';
// rad/s of spin a hit puts on a trailer (KICK=1.5: a car glancing a lorry's trailer)
const KICK = +(process.env.KICK || 0);
const JUMP_DEG = +(process.env.JUMP_DEG || 20);
// m a trailer moves in one step (110 km/h is 0.25 m) before it counts as put somewhere new
const TELEPORT_M = 3;
const VIEW_AHEAD = 100, VIEW_BEHIND = 35, VIEW_SIDE = 30;
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const deg = (rad) => (rad * 57.2958).toFixed(1);

/** One run; returns { steps, rigSteps, rigs, events, carriedHitch } */
function run(preset, seed) {
  let state = seed * 7919 + preset.length * 131;
  const rnd = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  const lv = H.createHighway(4242 + seed, preset);
  lv.id = `ls-${preset}-${seed}`;
  L.LEVELS.push(lv);
  L.setLevel(lv.id);
  const geo = H.laneGeo(lv._cfg), me = makeCar('saloon-rwd');
  const tr = createTraffic({ rnd });
  let pS = H.roadFrame(lv, lv.spawn.x, lv.spawn.y, null).s;
  const pOff = geo.centres[Math.floor(geo.centres.length / 2)];
  const place = () => {
    const pose = H.roadPose(lv, pS, pOff);
    Object.assign(me, { x: pose.x, y: pose.y, heading: pose.h, vx: Math.cos(pose.h) * SPEED,
      vy: Math.sin(pose.h) * SPEED });
  };
  const vis = (x, y, s) => {
    const ahead = s - pS;
    if (ahead < -VIEW_BEHIND || ahead > VIEW_AHEAD) return false;
    const frame = H.roadFrame(lv, x, y, s);
    return !frame || Math.abs(frame.off - pOff) < VIEW_SIDE;
  };
  place();
  H.stepHighway(lv, me);
  tr.reset(lv, 1, trafficStyleOf(STYLE));
  // (a load thrown clear by a hit would need the world's loose objects: not made here, so its
  // pieces are dropped - the heading is what is measured)
  const stepRig = (car, brake, step) => {
    if (car.trailer.load) car.trailer.load.out.length = 0;
    stepRigTrailer(car, brake, step, { cones: null, traffic: tr, rnd });
  };
  const out = { steps: 0, rigSteps: 0, rigs: new Set(), events: [], handover: [], teleports: 0, kicked: 0 };
  const last = new Map();   // slot -> { heading, phys, hitch }
  for (let t = 0; t < SECS; t += dt) {
    pS += SPEED * dt;
    place();
    H.stepHighway(lv, me);
    tr.step(dt, { player: me, others: [], visible: vis, stepRig });
    out.steps++;
    for (const slot of tr.list) {
      const trailer = slot.rig && slot.car.trailer;
      if (!trailer || slot.parked) continue;
      out.rigSteps++;
      // KICK: a hit's worth of spin put on a rig's trailer once, when it is first real and on screen
      // (a car running into it, which this headless run does not do)
      if (KICK && slot.phys && !slot.kicked && vis(trailer.x, trailer.y, slot.s)) {
        slot.kicked = t + 0.4;
        out.kicked++;
      }
      if (slot.kicked && t >= slot.kicked && !slot.kickDone) {
        slot.kickDone = true;
        trailer.yawRate += (slot.s % 2 < 1 ? 1 : -1) * KICK;
      }
      out.rigs.add(slot);
      const hitch = wrap(trailer.heading - slot.car.heading), before = last.get(slot);
      // (a rig put somewhere new - a recycle - moves metres in a step: not a snap)
      const moved = before ? Math.hypot(trailer.x - before.x, trailer.y - before.y) : 0;
      if (before && moved > TELEPORT_M) out.teleports++;
      else if (before) {
        const jump = Math.abs(wrap(trailer.heading - before.heading));
        const wasHitch = Math.abs(before.hitch);
        const inView = vis(trailer.x, trailer.y, slot.s) || vis(slot.car.x, slot.car.y, slot.s);
        if (before.phys && !slot.phys) out.handover.push(
          { t, wasHitch, nowHitch: Math.abs(hitch), inView });
        const hitchJump = Math.abs(wrap(hitch - before.hitch));
        if (Math.max(jump, hitchJump) * 57.3 > JUMP_DEG) out.events.push({ t: +t.toFixed(2), jumpDeg: deg(jump), hitchJumpDeg: deg(hitchJump),
          hitchBefore: deg(before.hitch), hitchAfter: deg(hitch), physBefore: before.phys,
          physNow: slot.phys, inView, pinFree: !!trailer.pinFree, roll: !!trailer.roll,
          wreck: !!slot.wreck, lanes: `${slot.lane}>${slot.laneT}`,
          kmh: +(Math.hypot(slot.car.vx, slot.car.vy) * 3.6).toFixed(0) });
      }
      last.set(slot, { x: trailer.x, y: trailer.y, heading: trailer.heading, phys: slot.phys, hitch });
    }
  }
  return out;
}

let kicked = 0, teleports = 0, steps = 0, rigSteps = 0, rigs = 0, events = [], handover = [];
for (const preset of PRESETS) for (const seed of SEEDS) {
  const out = run(preset, seed);
  teleports += out.teleports; kicked += out.kicked; steps += out.steps; rigSteps += out.rigSteps; rigs += out.rigs.size;
  for (const event of out.events) events.push({ preset, seed, ...event });
  handover.push(...out.handover.map((item) => ({ preset, seed, ...item })));
  console.log(`${preset} seed ${seed}: ${out.rigs.size} rigs, ${out.rigSteps} rig-steps, `
    + `${out.events.length} jumps over ${JUMP_DEG} deg, ${out.handover.length} real->carried `
    + `handovers`);
}
console.log(`kicked rigs: ${kicked}`);
console.log(`recycled rigs (put somewhere new, not counted): ${teleports}`);
console.log(`total: ${rigs} rigs, ${rigSteps} rig-steps, ${events.length} jumps over ${JUMP_DEG} deg `
  + `(${events.filter((event) => event.inView).length} in view)`);
for (const event of events.slice(0, 25)) console.log('  ' + JSON.stringify(event));
const big = handover.filter((item) => item.wasHitch > 0.35), some = handover.filter(
  (item) => item.wasHitch > 0.05);
console.log(`real->carried handovers: ${handover.length}, hitch over 3 deg: ${some.length}, over 20 deg: `
  + `${big.length}; biggest ${handover.length ? deg(Math.max(...handover.map((item) => item.wasHitch))) : 0} deg`);
process.exit(0);
