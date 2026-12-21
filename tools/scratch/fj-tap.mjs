// fj-tap.mjs - WHAT THE DAKAR AI HITS, AND WHY (worker FO): page-side taps for fj-gates.mjs.
// installTap puts a setter on every AI car's _hitKind (physics/punctures.ts noteHit sets it on each
// solid / car hit) and keeps a 5 s ring of (x, y, heading, speed) per car every chunk. Per hit of a
// solid it records the impact speed, the kind, the ground, and the speed the car had when the thing
// was 60 / 40 / 25 / 12 m ahead of it (seen straight on within 3 m of its width): how far ahead it
// could first have been seen, and how fast it was going then. tapStep (per chunk) notes rolls and
// tips (car.roll), slow spells on soft ground (bog) and what each put-back follows.
// tapSummary gives the tallies for the FJRESULT line.
/**
 * Page side: installs the taps (call once after the launch).
 * @returns {void}
 */
export function installTap() {
  const game = window.__game, tap = { hits: [], rolls: [], tips: [], bogs: 0, bogCars: 0,
    last: new Map(), seen: new Map(), backs: [], frame: 0 };
  window.__tap = tap;
  const SEEN_AT = [60, 40, 25, 12];
  const surfaceOf = (car) => (window.__ground(car.x, car.y).surface || {}).id;
  const solidsOf = () => game.level.solids || [];
  const nearestSolid = (car) => {
    let best = null, bestD = 1e9;
    for (const solid of solidsOf()) {
      const dist = Math.hypot(solid.x - car.x, solid.y - car.y) - (solid.r || 1);
      if (dist < bestD) { bestD = dist; best = solid; }
    }
    return { solid: best, dist: bestD };
  };
  const profile = (ring, solid) => {
    // walks the ring from now back: the oldest run of samples that kept the solid ahead and near
    const out = {};
    const reach = (solid.r || 1) + 3;
    for (const at of SEEN_AT) out['v' + at] = null;
    let firstAhead = null;
    for (let i = ring.length - 1; i >= 0; i--) {
      const [x, y, heading, speed, time] = ring[i];
      const relX = solid.x - x, relY = solid.y - y;
      const fwd = relX * Math.cos(heading) + relY * Math.sin(heading);
      const lat = -relX * Math.sin(heading) + relY * Math.cos(heading);
      if (fwd < 0 || Math.abs(lat) > reach) break;
      const dist = Math.hypot(relX, relY) - (solid.r || 1);
      for (const at of SEEN_AT) if (dist <= at) out['v' + at] = +speed.toFixed(1);
      firstAhead = { time, dist };
    }
    out.straightS = firstAhead ? +(ring[ring.length - 1][4] - firstAhead.time).toFixed(1) : 0;
    return out;
  };
  const onHit = (car, kind) => {
    const now = tap.frame / 60, was = tap.last.get(car) ?? -9;
    tap.last.set(car, now);
    if (now - was < 0.5) return;
    const ring = tap.seen.get(car) || [], pre = ring.slice(-3).reduce((m, s) => Math.max(m, s[3]), 0);
    const hit = { kind, v: +pre.toFixed(1), surf: surfaceOf(car), t: +now.toFixed(1) };
    if (kind !== 'car' && kind !== 'lamp') {
      const near = nearestSolid(car);
      if (near.solid && near.dist < 8) {
        hit.solid = near.solid.kind;
        Object.assign(hit, profile(ring, near.solid));
      }
    }
    tap.hits.push(hit);
  };
  for (const entry of game.ai) {
    const car = entry.car;
    let held = car._hitKind;
    Object.defineProperty(car, '_hitKind', { configurable: true, enumerable: true,
      get: () => held, set: (value) => { held = value; if (value) onHit(car, value); } });
  }
  window.__tapStep = (chunk) => {
    tap.frame += chunk;
    const time = tap.frame / 60;
    for (const entry of game.ai) {
      const car = entry.car, speed = Math.hypot(car.vx, car.vy);
      const ring = tap.seen.get(car) || [];
      tap.seen.set(car, ring);
      ring.push([car.x, car.y, car.heading, speed, time]);
      if (ring.length > 50) ring.shift();
      const phase = car.roll && car.roll.phase;
      const was = car.__phase;
      if (phase && phase !== 'none' && !was) {
        const hitSoon = (tap.last.get(car) ?? -9) > time - 1.5;
        const note = { v: +speed.toFixed(1), surf: surfaceOf(car), phase, t: +time.toFixed(1), hitSoon };
        let bump = null, bumpD = 1e9;
        for (const item of game.level.bumps || []) {
          const dist = Math.hypot(item.x - car.x, item.y - car.y) - (item.r || item.R || 1);
          if (dist < bumpD) { bumpD = dist; bump = item; }
        }
        if (bump && bumpD < 6) note.bump = bump.kind;
        (phase === 'tipping' ? tap.tips : tap.rolls).push(note);
      }
      car.__phase = phase && phase !== 'none' ? phase : null;
      // bog: under 6 m/s on soft ground for 2 s (not at the start, not queued behind a car)
      const soft = (window.__ground(car.x, car.y).surface || {}).plough >= 0.6;
      car.__slowT = soft && speed < 6 && time > 20 ? (car.__slowT || 0) + chunk / 60 : 0;
      if (car.__slowT > 2 && !car.__bogOn) { car.__bogOn = true; tap.bogs++; }
      if (car.__slowT === 0) car.__bogOn = false;
    }
  };
  // what the driver wanted at a stuck / put-back: its target speed, its plan, its own read cap
  window.__tapInfo = (car) => {
    const entry = game.ai.find((item) => item.car === car), state = entry && entry.drv.state;
    if (!state) return {};
    const shape = state.ownShape;
    return { vT: +(state.vT ?? -1).toFixed(1), vPlan: +(state.vPlan ?? -1).toFixed(1),
      readCap: shape && shape.readCap != null && shape.readCap < 1e6 ? +shape.readCap.toFixed(1) : null,
      obst: +(state.obst || 0).toFixed(1) };
  };
  window.__tapBack = (car) => {
    const ring = tap.seen.get(car) || [], time = tap.frame / 60;
    const slow = ring.slice(-30).every((s) => s[3] < 4);
    const rolled = (tap.rolls.length ? tap.rolls : []).some((n) => n.t > time - 12);
    const hitSoon = (tap.last.get(car) ?? -99) > time - 10;
    tap.backs.push({ slow, hitSoon, bog: !!car.__bogOn || car.__slowT > 0, surf: surfaceOf(car) });
  };
}

/**
 * Page side: the tallies of the taps.
 * @returns {object} counts by kind, the first-seen speeds, rolls, tips, bogs, put-back causes
 */
export function tapSummary() {
  const tap = window.__tap;
  const count = (list, keyOf) => {
    const out = {};
    for (const item of list) { const key = keyOf(item); out[key] = (out[key] || 0) + 1; }
    return out;
  };
  const med = (list) => {
    const sorted = list.filter((v) => v != null).sort((a, b) => a - b);
    return sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
  };
  const solid = tap.hits.filter((h) => h.solid);
  const hard = solid.filter((h) => h.v >= 8);
  return {
    hitKinds: count(tap.hits, (h) => h.kind), hitSolids: count(solid, (h) => h.solid),
    hardHits: hard.length, hardSolids: count(hard, (h) => h.solid),
    hitSpeedMed: med(tap.hits.map((h) => h.v)), hardSpeedMed: med(hard.map((h) => h.v)),
    seenV60: med(hard.map((h) => h.v60)), seenV40: med(hard.map((h) => h.v40)),
    seenV25: med(hard.map((h) => h.v25)), seenV12: med(hard.map((h) => h.v12)),
    seenStraightMed: med(hard.map((h) => h.straightS)),
    notSeen60: hard.filter((h) => h.v60 == null).length,
    rolls: tap.rolls.length, rollTally: count(tap.rolls, (n) => (n.hitSoon ? 'hit' : n.bump || n.surf)),
    tips: tap.tips.length, tipTally: count(tap.tips, (n) => (n.hitSoon ? 'hit' : n.bump || n.surf)),
    bogs: tap.bogs,
    backCause: count(tap.backs, (b) => (b.hitSoon ? 'hit' : b.bog ? 'bog' : b.slow ? 'slow-' + b.surf : 'other-' + b.surf)),
    hitsFirst: hard.slice(0, 10),
  };
}
