// sectionrace.mjs - a STRETCH of a race, for tools/aifieldcheck.mjs and tools/aisectioncheck.mjs.
//   SEC_FROM=m SEC_TO=m   every car's pass through that stretch (road distance on the lap) is logged
//                         (SECPASS lines): time, speeds, off-road seconds, incidents, contacts. Works in
//                         a full race and in a section run alike, so the two can be compared.
//   SNAP_FILE=f           (full race) when the first car of a lap reaches SEC_FROM every car's state is
//                         written to f: the starting states of a section run.
//   SECTION_FILE=f SECTION_PICK=n [SEC_GAP=m SEC_N=k]
//                         (section run) the cars within SEC_GAP m behind the leader of snapshot n (at most
//                         SEC_N of them, the nearest first) are put where they were, at the speed, tyre
//                         temperature and wear they had, and run on to SEC_TO. A driver is made again
//                         (its traits are the race's by place), so its memory starts empty.
//   CRASH_FILE=f          (full race) every WELL OFF, BIG HIT and SPIN is written with the state of the
//                         cars within 60 m from 4 s before it.
//   REPLAY_FILE=f REPLAY_PICK=n
//                         (replay) that record is run again from its state; REPLAY_DRV=0 leaves the
//                         drivers' own state fresh. What happened is printed against what did.
import { readFileSync, writeFileSync } from 'node:fs';
import { carState, driverState, putCarState, putDriverState, snapValue, fromSnap } from './racesnap.mjs';
import { wearMap, wearKey, clearWear, bumpWearClock } from '../../src/world/wear.ts';
// (a tree from before the rut cache has no rutfield: nothing to tell then)
const noteRutChange = await import('../../src/world/rutfield.ts').then((module) => module.noteRutChange, () => () => {});

const GAP_MAX_M = 200, SECTION_MAX_S = 60, REPLAY_TAIL_S = 2, NEAR_M = 60, BEFORE_S = 4;
const RING_EVERY_S = 0.5, RING_KEEP = 12, SECTION_T0 = 100, MAX_RECORDS = 400;
const CRASH_KINDS = new Set(['off', 'hit', 'spin']);

/**
 * What a section or replay run needs before the field is made: who is in it and where from.
 * @param env the environment
 * @returns the plan (indices of the race's cars, the race's field size, the states), or null
 */
export function prepareSection(env) {
  if (env.SECTION_FILE) {
    const data = JSON.parse(readFileSync(env.SECTION_FILE, 'utf8')), snap = data.snaps[+(env.SECTION_PICK || 0)];
    const gapMax = +(env.SEC_GAP || GAP_MAX_M);
    const pack = snap.cars.filter((each) => each.gap <= gapMax).sort((a, b) => a.gap - b.gap)
      .slice(0, +(env.SEC_N || 99));
    return { mode: 'section', data, snap, fieldN: data.fieldN, from: data.from, to: data.to,
      indices: pack.map((each) => each.idx).sort((a, b) => a - b), cars: Object.fromEntries(pack.map((each) => [each.idx, each])), t0: snap.t };
  }
  if (env.REPLAY_FILE) {
    const data = JSON.parse(readFileSync(env.REPLAY_FILE, 'utf8')), rec = data.records[+(env.REPLAY_PICK || 0)];
    return { mode: 'replay', data, rec, fieldN: data.fieldN, from: NaN, to: NaN,
      indices: rec.cars.map((each) => each.idx).sort((a, b) => a - b), cars: Object.fromEntries(rec.cars.map((each) => [each.idx, each])), t0: rec.tSnap };
  }
  return null;
}

/**
 * The recorder.
 * @param ctx field, sub, total, dt, prep, env, meta (level, carId, d, seed)
 * @returns hooks: restore, car, incident, contact, tick, report
 */
export function makeSection(ctx) {
  const { field, sub, total, dt, prep, env, meta } = ctx;
  const from = +(env.SEC_FROM ?? prep?.from ?? NaN), to = +(env.SEC_TO ?? prep?.to ?? NaN);
  const passes = [], snaps = [], snapped = new Set(), ring = [], crashes = [];
  let lastRing = -1e9, captured = null, t0 = 0, nowT = 0;
  const found = [], crashRec = !!env.CRASH_FILE, pendingLinks = [];
  const secOf = (entry) => (entry.sec ??= { acc: { offS: 0, contacts: 0, big: 0, inc: { off: 0, spin: 0, hit: 0, reset: 0, roll: 0 } }, open: {}, kIn: undefined, kOut: undefined, done: false });
  const speedOf = (car) => Math.hypot(car.vx, car.vy);
  /** What a driver remembers of the other cars and who it is attacking or covering (by place in the field). */
  const linksOf = (entry) => {
    const st = entry.drv.state, out = { sights: {}, seenV: {}, refs: {} }, place = (car) => field.findIndex((e) => e.car === car);
    field.forEach((other, k) => {
      if (other === entry) return;
      const sight = st.sights?.get(other.car), read = st.seenV?.get(other.car);
      if (sight) out.sights[k] = snapValue(sight);
      if (read) out.seenV[k] = snapValue(read);
    });
    for (const key of ['atk', 'cover']) if (st[key]) out.refs[key] = { ...snapValue(st[key], new Set(['car'])), car: st[key].car ? place(st[key].car) : null };
    if (st.leadCar) out.refs.leadCar = place(st.leadCar);
    for (const key of ['stopCar', 'oncomingCar']) if (st[key]) out.refs[key] = place(st[key]);
    // (the cars it has gone clear of: a WeakSet cannot be listed, each car is asked)
    if (st.stopClear) out.refs.stopClear = field.map((other, k) => (st.stopClear.has(other.car) ? k : -1)).filter((k) => k >= 0);
    if (st.mist) out.refs.mist = snapValue(st.mist);
    return out;
  };
  /** The links put back on a driver (cars named by their place in the recorded field). */
  const putLinks = (entry, links) => {
    const st = entry.drv.state, byPlace = (k) => field[prep.indices.indexOf(+k)]?.car;
    st.sights = new WeakMap(); st.seenV = new WeakMap();
    for (const [k, value] of Object.entries(links.sights)) if (byPlace(k)) st.sights.set(byPlace(k), fromSnap(value));
    for (const [k, value] of Object.entries(links.seenV)) if (byPlace(k)) st.seenV.set(byPlace(k), fromSnap(value));
    for (const key of ['atk', 'cover']) {
      const ref = links.refs[key];
      if (!ref) continue;
      const { car: target, ...rest } = fromSnap(ref);
      st[key] = target === null ? rest : { ...rest, car: byPlace(target) };
    }
    if (links.refs.leadCar !== undefined && byPlace(links.refs.leadCar)) st.leadCar = byPlace(links.refs.leadCar);
    for (const key of ['stopCar', 'oncomingCar']) if (links.refs[key] !== undefined) st[key] = byPlace(links.refs[key]) ?? null;
    if (links.refs.stopClear) st.stopClear = new WeakSet(links.refs.stopClear.map((k) => byPlace(k)).filter(Boolean));
    if (links.refs.mist) st.mist = fromSnap(links.refs.mist);
  };
  const stateOf = (entry, index) => ({ idx: prep ? prep.indices[index] : index, prog: entry.prog, dist: entry.lastQ, lastOn: entry.lastOn ?? null,
    car: carState(entry.car), drv: driverState(entry.drv), links: crashRec ? linksOf(entry) : null, hidden: crashRec || env.SNAP_FILE ? snapValue(entry.drv.hidden?.snap?.() ?? null) : null, laps: entry.laps.length });

  /** The ground's wear, the wear clock and the seeded random's place, as recorded (a replay). */
  const putWorld = (rec) => {
    if (rec.wear) {
      clearWear();
      noteRutChange(null);
      for (const plain of rec.wear) {
        const cell = fromSnap(plain);
        wearMap.set(wearKey(cell.cx, cell.cy), cell);
        if (cell.rut > 0) noteRutChange(1);
      }
      bumpWearClock(rec.wearClock);
    }
    if (rec.rng !== undefined && globalThis.__rng) globalThis.__rng.set(rec.rng);
  };
  /** The field put to the recorded state (section or replay). */
  function restore() {
    field.forEach((entry, index) => {
      const sn = prep.cars[prep.indices[index]];
      putCarState(entry.car, sn.car);
      // (a replay keeps the driver as it was made and puts its place back; a section lets it find its place)
      if (prep.mode !== 'replay') entry.drv.relocate();
      if (env.REPLAY_DRV !== '0') putDriverState(entry.drv, sn.drv, prep.mode === 'replay');
      if (prep.mode === 'replay' && env.REPLAY_DRV !== '0' && env.REPLAY_LINKS !== '0' && sn.links) pendingLinks.push([entry, sn.links]);
      // (only a driver built with its closure state exposed - an experiment - has a hidden part to put back)
      if (env.REPLAY_HIDDEN !== '0' && sn.hidden && entry.drv.hidden?.put) entry.drv.hidden.put(fromSnap(sn.hidden));
      entry.prog = sn.prog; entry.lastQ = sn.dist; entry.lastOn = sn.lastOn; entry.tl = 0; entry.laps = [];
      secOf(entry);
    });
    for (const [entry, links] of pendingLinks) putLinks(entry, links);
    if (prep.mode === 'replay' && env.REPLAY_WORLD !== '0') putWorld(prep.rec);
    t0 = prep.t0;
    return t0;
  }

  const enter = (entry, n, now) => {
    const s = secOf(entry);
    s.open[n] = { tIn: now, vIn: speedOf(entry.car), base: structuredClone(s.acc), gapIn: null };
    if (env.SNAP_FILE && !snapped.has(n)) {
      snapped.add(n);
      snaps.push({ n, t: now, cars: field.map((other, index) => ({ ...stateOf(other, index), gap: (entry.prog - (other.prog ?? entry.prog)) })) });
    }
  };
  const leave = (entry, n, now) => {
    const s = secOf(entry), open = s.open[n];
    if (!open) return;
    delete s.open[n];
    const inc = Object.fromEntries(Object.keys(s.acc.inc).map((key) => [key, s.acc.inc[key] - open.base.inc[key]]));
    const index = field.indexOf(entry), st = entry.drv.traits;
    passes.push({ idx: prep ? prep.indices[index] : index, skill: +st.skill.toFixed(3), persona: st.persona, n, tIn: +open.tIn.toFixed(3), tOut: +now.toFixed(3),
      secT: +(now - open.tIn).toFixed(3), vIn: +open.vIn.toFixed(2), vOut: +speedOf(entry.car).toFixed(2), offS: +(s.acc.offS - open.base.offS).toFixed(2),
      inc, contacts: s.acc.contacts - open.base.contacts, big: s.acc.big - open.base.big });
    s.done = true;
  };

  return {
    from, to, restore,
    /** Per car and step, after its lap read q and its progress were updated. */
    car(entry, q, now) {
      nowT = now;
      if (entry.prog == null || !isFinite(from)) return;
      const s = secOf(entry);
      if (isFinite(q.dist) && q.dist > sub.width / 2 + 0.5) s.acc.offS += dt;
      const kIn = Math.floor((entry.prog - from) / total), kOut = Math.floor((entry.prog - to) / total);
      // (the leader of a section snapshot is already past the run-in: it enters at the first step)
      if (s.kIn === undefined && prep?.mode === 'section' && kIn >= prep.snap.n) s.kIn = kIn - 1;
      if (s.kIn !== undefined && kIn > s.kIn) enter(entry, kIn, now);
      if (s.kOut !== undefined && kOut > s.kOut) leave(entry, kOut, now);
      s.kIn = kIn; s.kOut = kOut;
    },
    incident(kind, entry, other) {
      const s = secOf(entry);
      s.acc.inc[kind] = (s.acc.inc[kind] ?? 0) + 1;
      if (kind === 'hit' && other) { const so = secOf(other); so.acc.inc.hit++; }
      if (prep?.mode === 'replay') found.push({ kind, car: prep.indices[field.indexOf(entry)], t: +(nowT - t0).toFixed(3), x: entry.car.x, y: entry.car.y });
      if (!env.CRASH_FILE || !CRASH_KINDS.has(kind) || crashes.length >= MAX_RECORDS) return;
      const old = ring.filter((each) => each.t <= nowT - BEFORE_S).pop() ?? ring[0];
      if (!old) return;
      const c = entry.car, near = (a) => Math.hypot(a.x - c.x, a.y - c.y) < NEAR_M;
      const chosen = new Set(field.map((e, index) => (near(e.car) || e === entry || e === other ? index : -1)).filter((index) => index >= 0));
      const was = old.cars;
      for (let i = 0; i < was.length; i++) if (Math.hypot(was[i].car.x - c.x, was[i].car.y - c.y) < NEAR_M) chosen.add(i);
      crashes.push({ kind, t: +nowT.toFixed(3), tSnap: old.t, car: field.indexOf(entry), other: other ? field.indexOf(other) : null,
        pos: { x: c.x, y: c.y, h: c.heading, v: speedOf(c) }, rng: old.rng, wear: old.wear, wearClock: old.t,
        cars: (env.CRASH_NEAR ? [...chosen].sort((a, b) => a - b) : was.map((unused, index) => index)).map((index) => was[index]) });
    },
    contact(a, b, big) {
      for (const entry of [field[a], field[b]]) { const s = secOf(entry); s.acc.contacts++; if (big) s.acc.big++; }
    },
    /** Once a step, after the time moved on; true ends the run. */
    tick(now) {
      nowT = now;
      // TRAJ=from:to - every car's pose each step in that time span (a race and its replay can then be compared step by step)
      if (env.TRAJCAR) { const [from, to] = env.TRAJ.split(':').map(Number); if (now >= from && now <= to) { const entry = field[+env.TRAJCAR]; console.log('TSTATE ' + now.toFixed(4) + ' ' + JSON.stringify({ u: entry.lastU, st: driverState(entry.drv), hid: snapValue(entry.drv.hidden?.snap?.() ?? null), links: linksOf(entry), t: snapValue(entry.car.t), tyreT: entry.car.tyreT, ground: entry.car.surface?.id }, (k, v) => (typeof v === 'number' ? +v.toPrecision(12) : v))); } }
      if (env.TRAJ) { const [from, to] = env.TRAJ.split(':').map(Number); if (now >= from && now <= to) console.log('TRAJ ' + now.toFixed(4) + ' ' + field.map((entry) => [entry.car.x, entry.car.y, entry.car.heading, entry.car.vx, entry.car.vy].map((value) => value.toPrecision(10)).join(',')).join(' ')); }
      if (env.CRASH_FILE && now - lastRing >= RING_EVERY_S) {
        lastRing = now;
        ring.push({ t: now, cars: field.map((entry, index) => stateOf(entry, index)), rng: globalThis.__rng?.get(), wear: [...wearMap.values()].map((cell) => snapValue(cell)) });
        if (ring.length > RING_KEEP) ring.shift();
      }
      if (prep?.mode === 'replay') {
        const rec = prep.rec, rel = now - t0, target = rec.t - rec.tSnap;
        const entry = field[prep.indices.indexOf(rec.car)];
        if (!captured && rel >= target && entry) captured = { x: entry.car.x, y: entry.car.y, h: entry.car.heading, v: speedOf(entry.car) };
        return rel >= target + REPLAY_TAIL_S;
      }
      if (prep?.mode === 'section') return field.every((entry) => secOf(entry).done) || now - t0 > SECTION_MAX_S;
      return false;
    },
    report() {
      for (const pass of passes) console.log('SECPASS ' + JSON.stringify(pass));
      const groups = new Map();
      for (const pass of passes) (groups.get(pass.n) ?? groups.set(pass.n, []).get(pass.n)).push(pass);
      for (const [n, list] of groups) {
        const byIn = [...list].sort((a, b) => a.tIn - b.tIn).map((p) => p.idx), byOut = [...list].sort((a, b) => a.tOut - b.tOut).map((p) => p.idx);
        console.log('SECGROUP ' + JSON.stringify({ n, cars: list.length, placesChanged: byIn.filter((idx, place) => byOut[place] !== idx).length }));
      }
      if (env.SNAP_FILE) writeFileSync(env.SNAP_FILE, JSON.stringify({ ...meta, from, to, snaps }));
      if (env.CRASH_FILE) writeFileSync(env.CRASH_FILE, JSON.stringify({ ...meta, records: crashes }));
      if (prep?.mode === 'replay') {
        const rec = prep.rec;
        console.log('REPLAY ' + JSON.stringify({ was: { kind: rec.kind, car: rec.car, dt: +(rec.t - rec.tSnap).toFixed(2), pos: rec.pos }, found, at: captured,
          posErr: captured ? +Math.hypot(captured.x - rec.pos.x, captured.y - rec.pos.y).toFixed(2) : null, drv: env.REPLAY_DRV !== '0' }));
      }
    },
  };
}
