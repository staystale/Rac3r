// _n28balance.mjs - rival balance of one Story event, node only: the event's own field dealt as the game
// deals it (pool, front runners, upgraded levels, ramp, mix kinds) plus ONE extra car - the player's
// car driven by the same AI - on the event's first track, standing start, no car-to-car contact.
// Prints each rival's best lap, the player-car's best lap, its finishing place and its start slot.
// node tools/scratch/_n28balance.mjs EVENTID PLAYERCAR BUILD [SEED] [LAPS] [VENUE]
// BUILD: stock | limit (ENGINE and BODY at the event's limit) | eNbM (engine N, body M)
Object.assign(process.env, { STORY: '1', STORYEVENTS: '1', MORECIRCUITS: '1', MOREEVENTS: '1', REPLADDER: '1',
  EARLYEVENTS: '1', CAREERRAMP: '1', FRONTRUNNERS: '1', RIVALMIX2: '1', EVENTLIMIT: '1', FIRSTRUN: '1', REPGRID: '1' });
const [eventId, playerCar, build = 'stock', seedArg = '1', lapsArg = '3', venueArg] = process.argv.slice(2);
const seedIn = +seedArg, LAPS = +lapsArg;
const { makeCar, step, reset, PHYSICS_STEP_SECONDS } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { rampTune } = await import('../../src/story/careerramp.ts');
const { rivalDialsOfField, heatOf } = await import('../../src/story/rivalmix2.ts');
const { frontOf, frontClimbAt } = await import('../../src/story/frontrunners.ts');
const { frontLevelsFor } = await import('../../src/game/aiupgrades.ts');
const { startSlotByRep } = await import('../../src/story/gridplace.ts');
const { dealSeedOf } = await import('../../src/story/eventrun.ts');
const E = await import('../../src/story/events.ts');
const { levelMods, faultMods, stockLevels } = await import('../../src/carlevels.ts');
const { steerLockOf } = await import('../../src/levelspec.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { canBeRival } = await import('../../src/carclass.ts');
const { lapReadOf } = await import('../lib/lapread.mjs');
const { lcg } = await import('../../src/core/random.ts');

const base = E.EVENTS.find((each) => each.id === eventId);
// BOOST=n: the event's boost over the usual limit set to n (a what-if; one run, one event: the limit cache is per process)
const event = process.env.BOOST ? { ...base, boost: +process.env.BOOST } : base;
const venue = venueArg || event.venues[0], DIFF = 1, dealt = event.rep;
const seed = dealSeedOf(event.id, seedIn, 0);
const slot = startSlotByRep('lower', dealt, event.rivals, seed, event.rep);
const front = frontOf(event, seedIn, slot, dealt);
const tune0 = rampTune(DIFF, dealt, seed, 0, true);
const kinds = rivalDialsOfField(event, dealt, seed);
front.slots.forEach((place) => { kinds[place] = { ceiling: frontClimbAt(dealt), ...heatOf(event, dealt) }; });
const TUNE = { ...tune0, kinds };

// the rivals as the game deals them: the pool without the player's model, a model once, front runners from the quick ones
const rnd = lcg(seed >>> 0);
const pool = E.poolOf(event).filter(canBeRival).filter((id) => roadIdOf(id) !== roadIdOf(playerCar));
const deck = pool.slice();
for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
const rivals = deck.slice(0, event.rivals);
while (rivals.length < event.rivals) rivals.push(deck[rivals.length % deck.length]);
const quick = front.quick.filter(canBeRival).filter((id) => roadIdOf(id) !== roadIdOf(playerCar));
front.slots.forEach((place, order) => { if (quick.length && place < rivals.length) rivals[place] = quick[front.pick[order] % quick.length]; });

const rule = E.specOf(event), limit = E.limitOf(event);
let playerLevels = { ...stockLevels(playerCar) };
if (build === 'limit') { playerLevels.engine = limit.engine; playerLevels.body = limit.body; }
else if (/^e\d+b\d+$/.test(build)) { const [, en, bo] = /e(\d+)b(\d+)/.exec(build); playerLevels.engine = +en; playerLevels.body = +bo; }
const fits = E.fitsEvent(event, playerCar, playerLevels);

/** A car at its levels, mods applied as the game does for an AI or the player. */
function carAt(id, levels, tag) {
  const car = makeCar(id);
  car.spec = { ...car.spec, id: id + '#' + tag };
  if (levels) { Object.assign(car.mods, levelMods(id, levels)); Object.assign(car.mods, faultMods(levels)); Object.assign(car.spec, steerLockOf(id, levels)); }
  return car;
}
L.setLevel(venue); L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist, sp = L.LEVEL.spawn;
const offLap = L.querySubtrack(sub, sp.x, sp.y).dist > sub.width / 2;
const N = rivals.length + 1, field = [];
// slots: the player starts at `slot`, the rivals fill the rest in order
const order = []; let next = 0;
for (let s = 0; s < N; s++) order.push(s === slot ? -1 : next++);
order.forEach((who, s) => {
  const isPlayer = who < 0, id = isPlayer ? playerCar : rivals[who];
  const levels = isPlayer ? playerLevels : frontLevelsFor(front, id, seed, who);
  const car = carAt(id, levels, s + 1);
  const row = Math.floor(s / 2), side = s % 2 ? 3 : -3, bk = row * 9 + (s % 2 ? 4.5 : 0);
  if (offLap) { const ch = Math.cos(sp.heading), sh = Math.sin(sp.heading); reset(car, sp.x - ch * bk - sh * side, sp.y - sh * bk + ch * side, sp.heading); }
  else { const p = L.onTrack(sub, ((total - 15 - bk) % total + total) % total, side, {}); reset(car, p.x, p.y, p.rot); }
  const traits = isPlayer ? aiTraits(DIFF, who < 0 ? N - 1 : who, N, seed, { ...TUNE, kinds: [] }) : aiTraits(DIFF, who, rivals.length, seed, TUNE);
  const drv = createAIDriver(L.LEVEL, traits); car.mods.power *= drv.traits.power ?? 1;
  field.push({ isPlayer, id, levels, car, drv, prog: null, lastQ: null, laps: [], tl: 0, stuck: 0, done: null });
});
let t = 0;
while (t < 120 + LAPS * 200) {
  for (const f of field) {
    const c = f.car;
    L.barrierClamp(c); L.solidClamp(c); L.applyGround(c, PHYSICS_STEP_SECONDS);
    const lap = f.prog == null ? 1 : Math.max(1, Math.floor(f.prog / total) + 1);
    step(c, f.drv.drive(c, PHYSICS_STEP_SECONDS, { cars: field.filter((o) => o !== f).map((o) => o.car), lap, laps: LAPS }), PHYSICS_STEP_SECONDS);
    const q = lapReadOf(L.LEVEL, sub, c) || { trackDist: NaN, dist: NaN };
    if (isFinite(q.trackDist) && isFinite(q.dist)) {
      if (f.prog == null) f.prog = q.trackDist > total / 2 ? q.trackDist - total : q.trackDist;
      else { let dq = q.trackDist - f.lastQ; if (dq > total / 2) dq -= total; if (dq < -total / 2) dq += total; const b = Math.floor(f.prog / total); f.prog += dq;
        if (Math.floor(f.prog / total) > b && f.prog > 0) { if (b >= 0) f.laps.push(t - f.tl); f.tl = t; if (b + 1 >= LAPS && !f.done) f.done = t; } }
      f.lastQ = q.trackDist;
    }
    f.stuck = Math.hypot(c.vx, c.vy) < 1 ? f.stuck + PHYSICS_STEP_SECONDS : 0;
  }
  t += PHYSICS_STEP_SECONDS;
  if (field.every((f) => f.done)) break;
}
const best = (f) => (f.laps.length ? Math.min(...f.laps.slice(f.laps.length > 1 ? 1 : 0)) : NaN);
const rs = field.filter((f) => !f.isPlayer), me = field.find((f) => f.isPlayer);
const bests = rs.map(best).filter(isFinite).sort((a, b) => a - b);
const med = bests[Math.floor(bests.length / 2)];
const ranked = field.filter((f) => f.done).sort((a, b) => a.done - b.done);
const place = ranked.indexOf(me) + 1;
console.log(JSON.stringify({ event: eventId, venue, seed: seedIn, player: playerCar, build, levels: [playerLevels.engine, playerLevels.body], fits, limit: [limit.engine, limit.body],
  rule: [rule.engine.aiTop, rule.body.aiTop], slot, rivals: rs.length, rivalBestFast: +bests[0]?.toFixed(2), rivalBestMed: +med?.toFixed(2), rivalBestSlow: +bests[bests.length - 1]?.toFixed(2),
  playerBest: +best(me).toFixed(2), vsMedPct: +((best(me) / med - 1) * 100).toFixed(1), vsFastPct: +((best(me) / bests[0] - 1) * 100).toFixed(1), place, of: N, finished: ranked.length,
  front: rs.map((f, i) => (front.slots.includes(i) ? f.id + ':' + f.levels?.engine + '/' + f.levels?.body : null)).filter(Boolean) }));
