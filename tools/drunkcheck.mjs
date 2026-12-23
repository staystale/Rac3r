// drunkcheck.mjs - THE DRUNK DRIVERS (src/ai/trafficQuirk.ts), headless on the highway traffic as
// tools/trafficcheck.mjs runs it: a scripted player at SPEED km/h for SECS s, the traffic's style
// DRUNK DRIVERS (Ddrift) with every drunk driver at one level in turn. Per level: how many drunk
// cars, the widest each got from its lane line, the biggest heading change in one step, and what
// they touched - another car, or a barrier (a damage hit with no car in contact). The slight and
// very drunk must touch nothing; the asleep may, and the asleep's EPISODES (a drift begun on a
// real, near car) and how many of them ended in a hit are counted per 100.
// node tools/drunkcheck.mjs   SECS=60 SPEED=100 SEEDS=1,2,3 PRESETS=motorway,dual,walled SHARE=0.5
// FAST=1: an asleep car's wait between drifts is 4-7 s while it is near enough to be real (more
// drifts per run; each drift is the same)
// DBG=1: print each drunk car's first contact
// LEVELS=slight,very,asleep (the widest is the car's place off its lane line, which also holds the
// traffic's lean away from a car and its edging over: not the weave alone)
import { makeCar, PHYSICS_STEP_SECONDS as dt } from '../src/vehicle.ts';
import * as L from '../src/lab.ts';
import * as H from '../src/highway.ts';
import { createTraffic } from '../src/traffic.ts';
import { carContact } from '../src/contact.ts';
import { trafficStyleOf } from '../src/ai/trafficStyle.ts';
H.addHighwayLevel();

const SECS = +(process.env.SECS || 60), SPEED = +(process.env.SPEED || 100) / 3.6;
const SEEDS = (process.env.SEEDS || '1,2,3').split(',').map(Number);
const PRESETS = (process.env.PRESETS || 'motorway,dual,walled').split(',');
const SHARE = +(process.env.SHARE || 0.5);
const LEVELS = (process.env.LEVELS || 'slight,very,asleep').split(',');
const MIXES = { slight: [1, 0, 0], very: [0, 1, 0], asleep: [0, 0, 1] };
// s after the jerk that a hit still counts as that drift's
const AFTER_S = 3;
// a car further than this from its line is being placed or changing lane, not weaving
const SETTLED_M = 6;
// s a car keeps its lane before its place counts as its weave (a lane change has settled)
const CALM_S = 4;
const VIEW_AHEAD = 100, VIEW_BEHIND = 35, VIEW_SIDE = 30;
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** One run: a preset, a seed and a level; returns the numbers. */
function run(preset, seed, level) {
  let state = seed * 7919 + preset.length * 131;
  const rnd = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  const lv = H.createHighway(4242 + seed, preset);
  lv.id = `dk-${preset}-${seed}-${level}`;
  L.LEVELS.push(lv);
  L.setLevel(lv.id);
  const geo = H.laneGeo(lv._cfg), centres = geo.centres, me = makeCar('saloon-rwd');
  const base = trafficStyleOf('Ddrift');
  const style = { ...base, driving: { ...base.driving, driftShare: SHARE, wobbleShare: 0,
    drunkMix: MIXES[level] } };
  const tr = createTraffic({ rnd });
  let pS = H.roadFrame(lv, lv.spawn.x, lv.spawn.y, null).s;
  const pOff = centres[Math.floor(centres.length / 2)];
  const place = () => {
    const pose = H.roadPose(lv, pS, pOff);
    Object.assign(me, { x: pose.x, y: pose.y, heading: pose.h, vx: Math.cos(pose.h) * SPEED,
      vy: Math.sin(pose.h) * SPEED });
  };
  // the view as the game gives it (as tools/trafficcheck.mjs): cars are made and kept out of it
  const vis = (x, y, s) => {
    const ahead = s - pS;
    if (ahead < -VIEW_BEHIND || ahead > VIEW_AHEAD) return false;
    const frame = H.roadFrame(lv, x, y, s);
    return !frame || Math.abs(frame.off - pOff) < VIEW_SIDE;
  };
  place();
  H.stepHighway(lv, me);
  tr.reset(lv, 1, style);
  const seen = new Map();   // car -> { widest, heading, headMax, touched, hits, hitBarrier }
  const episodes = [];      // { car, until, hit }
  let contactSteps = 0;
  const heading = new Map(), hits = new Map(), phase = new Map();
  for (let t = 0; t < SECS; t += dt) {
    pS += SPEED * dt;
    place();
    H.stepHighway(lv, me);
    tr.step(dt, { player: me, others: [], visible: vis });
    // the traffic's own cars and rig trailers (not the parked, litter or roaming bodies, which
    // touch each other whatever the drivers do)
    const cars = tr.list.flatMap((slot) => (slot.trailer ? [slot.car, slot.trailer] : [slot.car]));
    const touching = new Set();
    for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
      if (cars[i].trailer !== cars[j] && cars[j].trailer !== cars[i] && carContact(cars[i], cars[j])) {
        touching.add(cars[i]);
        touching.add(cars[j]);
        contactSteps++;
      }
    }
    for (const slot of tr.list) {
      const quirk = slot.quirk, car = slot.car;
      const hitsNow = car.dmgHits || 0, hitsBefore = hits.get(car) ?? hitsNow;
      hits.set(car, hitsNow);
      if (!quirk || quirk.kind !== 'drift' || slot.parked || (slot.dir ?? 1) < 0) continue;
      // FAST: while a car is near enough to be real, its waits shrink to 4-7 s
      if (process.env.FAST && quirk.level === 'asleep' && slot.phys && quirk.sleep.phase === 'quiet'
        && quirk.sleep.until > quirk.clock + 8) quirk.sleep.until = quirk.clock + 4 + rnd() * 3;
      let row = seen.get(car);
      if (!row) seen.set(car, row = { widest: 0, headMax: 0, car: 0, barrier: 0, phys: 0 });
      const away = Math.abs(slot.off - slot.laneOff);
      if (slot.laneT !== slot.lane) slot.calmFrom = t + CALM_S;
      if (slot.laneT === slot.lane && away < SETTLED_M && t > 3 && t > (slot.calmFrom ?? 0)) row.widest = Math.max(row.widest, away);
      const last = heading.get(car);
      if (last !== undefined && slot.phys) row.headMax = Math.max(row.headMax, Math.abs(wrap(car.heading - last)));
      heading.set(car, car.heading);
      if (slot.phys) row.phys++;
      const hitNow = hitsNow > hitsBefore || slot.wreck;
      const byCar = touching.has(car);
      if (byCar && process.env.DBG && !slot.dbg) {
        slot.dbg = true;
        const partner = tr.cars.find((o) => o !== car && carContact(o, car));
        const owner = tr.list.find((o) => o.car === partner || o.trailer === partner);
        const here = H.roadFrame(lv, car.x, car.y, null), there = H.roadFrame(lv, partner.x, partner.y, null);
        console.log(`  contact ${preset} t ${t.toFixed(1)} ${quirk.level}: ds ${(there.s - here.s).toFixed(1)} `
          + `dOff ${(there.off - here.off).toFixed(2)} weave ${(slot.off - slot.laneOff).toFixed(2)} `
          + `v ${(slot.vAl * 3.6).toFixed(0)}/${owner && (owner.vAl * 3.6).toFixed(0)} lanes ${slot.lane}>${slot.laneT} `
          + `partner ${owner && (owner.quirk ? owner.quirk.level : '-')} ${owner && owner.car !== partner ? 'trailer' : ''} `
          + `lane ${owner && owner.lane}>${owner && owner.laneT} dir ${owner && owner.dir}`);
      }
      if (byCar) row.car++;
      else if (hitNow) row.barrier++;
      if (quirk.level === 'asleep') {
        const was = phase.get(car) ?? 'quiet', now = quirk.sleep.phase;
        if (was === 'quiet' && now === 'drift' && slot.phys) episodes.push({ car,
          until: Infinity, hit: false, kind: '' });
        if (was !== 'quiet' && now === 'quiet') for (const ep of episodes) if (ep.car === car
          && ep.until === Infinity) ep.until = t + AFTER_S;
        phase.set(car, now);
        for (const ep of episodes) if (ep.car === car && t <= ep.until && (byCar || hitNow)
          && !ep.hit) { ep.hit = true; ep.kind = byCar ? 'car' : 'barrier'; }
      }
    }
  }
  return { cars: seen.size, rows: [...seen.values()], episodes, contactSteps };
}

let bad = 0;
for (const level of LEVELS) {
  let all = 0, cars = 0, widest = 0, headMax = 0, byCar = 0, barrier = 0, episodes = 0, hitEpisodes = 0;
  const kinds = { car: 0, barrier: 0 };
  for (const preset of PRESETS) for (const seed of SEEDS) {
    const out = run(preset, seed, level);
    cars += out.cars;
    all += out.contactSteps;
    for (const row of out.rows) {
      widest = Math.max(widest, row.widest);
      headMax = Math.max(headMax, row.headMax);
      byCar += row.car;
      barrier += row.barrier;
    }
    episodes += out.episodes.length;
    for (const episode of out.episodes) if (episode.hit) { hitEpisodes++; kinds[episode.kind]++; }
  }
  console.log(`${level.padEnd(7)}: ${cars} drunk cars, widest ${widest.toFixed(2)} m off its lane line, `
    + `biggest heading change ${(headMax * 57.3).toFixed(2)} deg a step, touched a car in ${byCar} car-steps and a barrier in `
    + `${barrier} (all traffic contact steps: ${all})` + (level === 'asleep' ? `; ${episodes} drifts, ${hitEpisodes} ended in a hit (${kinds.car} car, ${kinds.barrier} barrier) = ${(100 * hitEpisodes / Math.max(1, episodes)).toFixed(1)} per 100` : ''));
  if (level !== 'asleep' && byCar + barrier > 0) bad++;
}
console.log(bad ? 'FAIL: a fair level touched something' : 'fair levels touched nothing');
process.exit(bad ? 1 : 0);
