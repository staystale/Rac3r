// _lorrysnap.mjs - DO A LORRY'S TRAILER SNAP ROUND IN ONE STEP? (owner 12-23: artic trailers on the
// highway "sometimes snap round"). A scripted player drives past the highway traffic (as
// tools/drunkcheck.mjs), the style with many rigs; every step each traffic rig's trailer heading
// is compared with the step before. A jump of more than JUMP_DEG is listed with what the rig was
// doing: real physics now and a step ago (phys), the hitch angle before and after, in view, off
// its pin, rolling, wrecked, lane change. Nothing in the game is changed.
// node tools/scratch/_lorrysnap.mjs   SECS=120 SPEED=110 SEEDS=1,2,3 PRESETS=motorway,dual,walled
import { makeCar, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { carContact, carContacts } from '../../src/contact.ts';
import { hit } from '../../src/damage.ts';
import * as L from '../../src/lab.ts';
import * as H from '../../src/highway.ts';
import { createTraffic } from '../../src/traffic.ts';
import { trafficStyleOf } from '../../src/ai/trafficStyle.ts';
import { FIX } from '../../src/core/fixes.ts';
import { stepRigTrailer } from '../../src/game/rigstep.ts';
H.addHighwayLevel();
// RIGEASE=1: ?rigease on (ai/trafficRigEase.ts)
FIX.rigease = process.env.RIGEASE === '1';
// TOWTRAFFIC=1: ?towing and ?towtraffic on: pickups, vans and 4x4s tow (ai/trafficTow.ts)
FIX.towing = FIX.towtraffic = process.env.TOWTRAFFIC === '1';

const SECS = +(process.env.SECS || 120), SPEED = +(process.env.SPEED || 110) / 3.6;
const SEEDS = (process.env.SEEDS || '1,2,3').split(',').map(Number);
const PRESETS = (process.env.PRESETS || 'motorway,dual,walled').split(',');
const STYLE = process.env.STYLE || 'Mrig';
// rad/s of spin a hit puts on a trailer (KICK=1.5: a car glancing a lorry's trailer)
const KICK = +(process.env.KICK || 0);
// RAM=1: the player (still placed on the road, as above) is also a body in the contact pass: it
// comes up alongside the nearest rig and sideswipes its trailer (contacts resolved as game/sim.ts
// does), then drives on - the case a hit's spin comes from
const RAM = process.env.RAM === '1';
const JUMP_DEG = +(process.env.JUMP_DEG || 20);
// m a trailer moves in one step (110 km/h is 0.25 m) before it counts as put somewhere new
const TELEPORT_M = 3;
// steps after a handover whose biggest tail jump is taken (0.5 s)
const WINDOW = 60;
const VIEW_AHEAD = 100, VIEW_BEHIND = 35, VIEW_SIDE = 30;
// m the sideswiper's centre is from the trailer's (a car 1.8 m and a trailer 2.55 m wide touch
// under 2.2), and the sideways speed it moves at
const OVERLAP_M = +(process.env.OVERLAP_M || 1.5), RAM_RATE = 1.5;
const cm = (metres) => (metres * 100).toFixed(1) + ' cm';
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const deg = (rad) => (rad * 57.2958).toFixed(1);

/**
 * The sideswiping player's lane offset: beside the lorries, then across so that its body overlaps
 * the nearest rig's trailer as it comes alongside (a glancing hit), then back.
 */
function ramOffset(tr, geo, pS, now) {
  const rig = tr.list.filter((slot) => slot.rig && slot.car.trailer && !slot.parked
    && slot.s > pS - 30 && slot.s < pS + 200).sort((one, two) => one.s - two.s)[0];
  let aim = geo.centres[1] ?? geo.centres[0];
  if (rig) {
    const length = rig.car.trailer.spec.lf + rig.car.trailer.spec.len;
    const gap = pS - rig.s;   // + : the player is ahead of the cab
    if (gap < 12 && gap > -length - 6) aim = rig.off + OVERLAP_M;
  }
  return now + Math.max(-RAM_RATE * dt, Math.min(RAM_RATE * dt, aim - now));
}

/** One run; returns { steps, rigSteps, rigs, events, carriedHitch } */
function run(preset, seed) {
  let state = seed * 7919 + preset.length * 131;
  const rnd = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  const lv = H.createHighway(4242 + seed, preset);
  lv.id = `ls-${preset}-${seed}`;
  L.LEVELS.push(lv);
  L.setLevel(lv.id);
  const geo = H.laneGeo(lv._cfg), me = makeCar('saloon-rwd');
  let rammed = new Set();
  const tr = createTraffic({ rnd });
  let pS = H.roadFrame(lv, lv.spawn.x, lv.spawn.y, null).s;
  let pOff = geo.centres[Math.floor(geo.centres.length / 2)];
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
  if (RAM) pOff = geo.centres[1] ?? pOff;
  place();
  H.stepHighway(lv, me);
  tr.reset(lv, 1, trafficStyleOf(STYLE));
  // (a load thrown clear lands in a bare list of loose objects: only the heading is measured)
  const loose = { list: [], add(item) { this.list.push(item); } };
  const stepRig = (car, brake, step) => stepRigTrailer(car, brake, step,
    { cones: loose, traffic: tr, rnd });
  const out = { steps: 0, rigSteps: 0, rigs: new Set(), events: [], handover: [], teleports: 0, towSteps: 0, kicked: 0, trace: [], maxHitch: 0, steps2: [], windows: [],
    calm: { real: [], carried: [] } };
  const last = new Map();   // slot -> { heading, phys, hitch }
  for (let t = 0; t < SECS; t += dt) {
    pS += SPEED * dt;
    if (RAM) pOff = ramOffset(tr, geo, pS, pOff);
    place();
    H.stepHighway(lv, me);
    tr.step(dt, { player: me, others: [], visible: vis, stepRig });
    if (RAM) {
      const all = [me, ...tr.cars], startVel = all.map((car) => [car.vx, car.vy]);
      for (const slot of tr.list) {
        const body = slot.rig && slot.car.trailer;
        if (body && (carContact(me, body) || carContact(me, slot.car))) rammed.add(slot);
      }
      carContacts(all);
      all.forEach((car, at) => hit(car, startVel[at][0], startVel[at][1]));
      if (Math.round(t / dt) % 600 === 0) out.trace.push(`${t.toFixed(0)}s off ${H.roadFrame(lv, me.x, me.y, null).off.toFixed(1)} v ${(Math.hypot(me.vx, me.vy) * 3.6).toFixed(0)}`);
    }
    out.steps++;
    for (const slot of tr.list) {
      const trailer = slot.rig && slot.car.trailer;
      if (!trailer || slot.parked) continue;
      out.rigSteps++;
      if (slot.tow) out.towSteps++;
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
      if (slot.phys) out.maxHitch = Math.max(out.maxHitch, Math.abs(hitch));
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
      // THE TAIL'S JUMP: where the trailer's tail is from its cab, and how much that change differs
      // from the step before's (a smooth turn changes it steadily; a snap is a spike of metres)
      const tailX = trailer.x - Math.cos(trailer.heading) * trailer.spec.len / 2 - slot.car.x;
      const tailY = trailer.y - Math.sin(trailer.heading) * trailer.spec.len / 2 - slot.car.y;
      const stepX = before ? tailX - before.tailX : 0, stepY = before ? tailY - before.tailY : 0;
      if (before && !(moved > TELEPORT_M)) {
        const jump = before.stepX === undefined ? 0 : Math.hypot(stepX - before.stepX, stepY - before.stepY);
        out.steps2.push(jump);
        if (process.env.DBG && jump > 0.3) console.log(`  big step t ${t.toFixed(2)} ${preset} seed ${seed}: jump ${cm(jump)}, phys ${before.phys}>${slot.phys}, trailer heading ${deg(wrap(trailer.heading - before.heading))}, cab heading ${deg(wrap(slot.car.heading - before.cabH))}, cab moved ${(Math.hypot(slot.car.x - before.cabX, slot.car.y - before.cabY)).toFixed(2)} m, hitch ${deg(before.hitch)}>${deg(hitch)}`);
        if (before.phys && !slot.phys) slot.win = { dir: 'real->carried', left: WINDOW, max: 0 };
        if (!before.phys && slot.phys) slot.win = { dir: 'carried->real', left: WINDOW, max: 0 };
        if (slot.win) {
          slot.win.max = Math.max(slot.win.max, jump);
          if (--slot.win.left <= 0) { out.windows.push(slot.win); slot.win = null; }
        } else out.calm[slot.phys ? 'real' : 'carried'].push(jump);
      }
      last.set(slot, { cabH: slot.car.heading, cabX: slot.car.x, cabY: slot.car.y, tailX, tailY, stepX: moved > TELEPORT_M ? undefined : stepX,
        stepY: moved > TELEPORT_M ? undefined : stepY, x: trailer.x, y: trailer.y, heading: trailer.heading, phys: slot.phys, hitch });
    }
  }
  out.rammed = rammed.size;
  return out;
}

const windows = [], calm = { real: [], carried: [] };
let towSteps = 0, maxHitch = 0, kicked = 0, teleports = 0, steps = 0, rigSteps = 0, rigs = 0, events = [], handover = [];
for (const preset of PRESETS) for (const seed of SEEDS) {
  const out = run(preset, seed);
  windows.push(...out.windows); calm.real.push(...out.calm.real); calm.carried.push(...out.calm.carried);
  maxHitch = Math.max(maxHitch, out.maxHitch); teleports += out.teleports; kicked += out.kicked; towSteps += out.towSteps; steps += out.steps; rigSteps += out.rigSteps; rigs += out.rigs.size;
  for (const event of out.events) events.push({ preset, seed, ...event });
  handover.push(...out.handover.map((item) => ({ preset, seed, ...item })));
  if (RAM) console.log(`  player: ${out.trace.join(' | ')}; rigs touched ${out.rammed}`);
  console.log(`${preset} seed ${seed}: ${out.rigs.size} rigs, ${out.rigSteps} rig-steps, `
    + `${out.events.length} jumps over ${JUMP_DEG} deg, ${out.handover.length} real->carried `
    + `handovers`);
}
const pct = (list, share) => (list.length ? [...list].sort((one, two) => one - two)[Math.min(list.length - 1, Math.floor(list.length * share))] : 0);
for (const dir of ['real->carried', 'carried->real']) {
  const maxes = windows.filter((item) => item.dir === dir).map((item) => item.max);
  console.log(`TAIL JUMP, the 0.5 s after a ${dir} handover: ${maxes.length} handovers, biggest ${cm(maxes.reduce((big, value) => Math.max(big, value), 0))}, p95 ${cm(pct(maxes, 0.95))}, median ${cm(pct(maxes, 0.5))}`);
}
for (const mode of ['real', 'carried']) console.log(`TAIL JUMP, other steps, rig ${mode}: biggest ${cm(calm[mode].reduce((big, value) => Math.max(big, value), 0))}, p95 ${cm(pct(calm[mode], 0.95))}`);
console.log(`rigease: ${FIX.rigease}`);
console.log(`kicked rigs: ${kicked}; the biggest hitch angle of a real-physics rig: ${deg(maxHitch)} deg`);
for (const item of handover.sort((one, two) => two.wasHitch - one.wasHitch).slice(0, 5)) console.log(
  `  handover: ${item.preset} seed ${item.seed} t ${item.t.toFixed(1)}: hitch ${deg(item.wasHitch)} deg -> ${deg(item.nowHitch)}, in view ${item.inView}`);
console.log(`recycled rigs (put somewhere new, not counted): ${teleports}`);
console.log(`towing cars (pickups, vans, 4x4s) among the rigs: ${towSteps} rig-steps`);
console.log(`total: ${rigs} rigs, ${rigSteps} rig-steps, ${events.length} jumps over ${JUMP_DEG} deg `
  + `(${events.filter((event) => event.inView).length} in view)`);
for (const event of events.slice(0, 25)) console.log('  ' + JSON.stringify(event));
const big = handover.filter((item) => item.wasHitch > 0.35), some = handover.filter(
  (item) => item.wasHitch > 0.05);
console.log(`real->carried handovers: ${handover.length}, hitch over 3 deg: ${some.length}, over 20 deg: `
  + `${big.length}; biggest ${handover.length ? deg(handover.reduce((big, item) => Math.max(big, item.wasHitch), 0)) : 0} deg`);
process.exit(0);
