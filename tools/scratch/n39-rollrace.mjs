// n39-rollrace.mjs - a whole race in the real game page (deterministic, no drawing), every car's
// rolls by cause, its laps and incidents. Measure only.
//   node n39-rollrace.mjs <out.json> [level] [playerCar] [seed] [laps] [aiCount] [diff] [stop]
// Env: RAC3R_QUERY (extra switches, commas for &), CAP_S (race cap in game seconds, default 600).
// The page sampler runs once per frame (two physics steps) inside the page: no round trips.
import fs from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, installDriver } from '../lib/determinism.mjs';

const [out, level = 'oultonpork-fosters', playerCar = 'volvoh-850t5r', seedArg = '1',
  lapsArg = '3', countArg = '20', diffArg = '4', stopArg = '10'] = process.argv.slice(2);
const SKIP = '&skip=world,ground,car&careerramp=1&cornerpace=1&rankslider=1' + extraQuery();
const CAP_S = +(process.env.CAP_S || 600);

/** Page side: install the sampler (window.__watch(frames)) over the launched race. */
function installWatch(laps) {
  const game = window.__game, state = { t: 0, cars: [], events: [], spinEvents: [], laps, frames: 0 };
  window.__watchState = state;
  const entries = () => [{ car: game.car, drv: null }, ...game.ai];
  let tipModule = null, queryModule = null;
  import('/src/world/tyrewall.ts').then((mod) => { queryModule = mod; });
  import('/src/physics/tip.ts').then((mod) => { tipModule = mod; });
  const total = () => game.level.subtrack.totalDist;
  const sample = () => {
    const list = entries();
    list.forEach((entry, index) => {
      const car = entry.car;
      let rec = state.cars[index];
      if (!rec) {
        rec = state.cars[index] = { index, id: String(car.spec.id), prevPhase: 'none', rolls: car._rolls || 0,
          hits: car.dmgHits || 0, touches: car.dmgTouches || 0, rollHits: car.dmgRolls || 0,
          hitT: -99, airT: -99, laps: [], lapT: 0, finish: null, spinT: -99, spins: 0, contacts: 0,
          jumps: 0, secRace: 0, ratioSum: 0, ratioN: 0, overT: 0, secRoll: 0, secSpin: 0, secOff: 0, secHit: 0, startHits: 0, bill: 0, x: car.x, y: car.y, traits: entry.drv ? { skill: entry.drv.traits.skill,
            pace: entry.drv.traits.pace, gain: entry.drv.traits.cornerGain || 0,
            persona: entry.drv.traits.persona } : null, tipRun: null, lastLap: 0,
          cg: car.spec.cg || car.spec.cgH || 0.52, track: car.spec.trackWidth || 0, lastPull: 0 };
      }
      const phase = car.roll ? car.roll.phase : 'none';
      const hits = car.dmgHits || 0, touches = car.dmgTouches || 0, rollHits = car.dmgRolls || 0;
      // (a hit that is not the ground met while rolling)
      if (hits - rollHits > rec.hits - rec.rollHits || touches > rec.touches) {
        rec.hitT = state.t;
        rec.contacts++;
        if (state.t < 10) rec.startHits++;
      }
      rec.hits = hits; rec.touches = touches; rec.rollHits = rollHits;
      if (car.air > 0) rec.airT = state.t;
      const speed = Math.hypot(car.vx, car.vy);
      const step = 1 / 60;
      if (rec.finish == null && phase === 'none') {
        rec.secRace += step;
        const plan = entry.drv ? entry.drv.state.vT || 0 : 0;
        if (plan > 5) { rec.ratioSum += speed / plan; rec.ratioN++; if (speed > plan * 1.05) rec.overT += step; }
      }
      if (phase !== 'none' && phase !== 'tipping') rec.secRoll += step;
      if (state.t - rec.hitT < 0.5) rec.secHit += step;
      rec.bill = car.dmgBill || 0;
      if (queryModule && game.level.subtrack) {
        const road = queryModule.querySubtrack(game.level.subtrack, car.x, car.y);
        if (isFinite(road.dist) && road.dist > game.level.subtrack.width / 2 + 0.5) rec.secOff += step;
      }
      if (Math.hypot(car.x - rec.x, car.y - rec.y) > 6) rec.jumps++;
      rec.x = car.x; rec.y = car.y;
      // a slide past 70 degrees above 5 m/s: a spin, one per 3 s
      if (speed > 5 && !car.roll) {
        let angle = Math.atan2(car.vy, car.vx) - car.heading;
        angle = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
        if (angle > 1.22) rec.secSpin += 1 / 60;
        if (angle > 1.22 && state.t - rec.spinT > 3) {
          rec.spinT = state.t; rec.spins++;
          const plan = entry.drv ? entry.drv.state.vT || 0 : 0;
          state.spinEvents.push({ t: +state.t.toFixed(2), car: rec.id, index, speed: +speed.toFixed(1),
            plan: +plan.toFixed(1), touch: state.t - rec.hitT < 2, touchAgo: +(state.t - rec.hitT).toFixed(2),
            corner: +(((car._prog || 0) % total()) / total()).toFixed(3), pull: +((car._tipPull || 0) / 9.81).toFixed(2),
            surface: car.surface ? (car.surface.id || '') : '' });
        }
      }
      const point = tipModule ? tipModule.tipPoint(car) : 0;
      // the last 3 s, every 6th frame: speed, planned speed, steering, pull and tip point in g,
      // each wheel's grip, the ground, the distance past the road's edge
      if (state.frames % 6 === 0) {
        const ring = rec.ring || (rec.ring = []);
        const road = queryModule && game.level.subtrack
          ? queryModule.querySubtrack(game.level.subtrack, car.x, car.y) : null;
        ring.push([+state.t.toFixed(1), +speed.toFixed(1), entry.drv ? +(entry.drv.state.vT || 0).toFixed(1) : 0,
          +(car.delta || 0).toFixed(2), +((car._tipPull || 0) / 9.81).toFixed(2), +(point / 9.81).toFixed(2),
          (car.wheelSurf || []).map((wheel) => (wheel && wheel.mu !== undefined ? +wheel.mu.toFixed(2) : -1)),
          car.surface ? (car.surface.id || '') : '', road ? +(road.dist - game.level.subtrack.width / 2).toFixed(1) : 0]);
        if (ring.length > 31) ring.shift();
      }
      if (phase === 'tipping' && rec.prevPhase !== 'tipping' && rec.prevPhase === 'none') {
        const pull = Math.abs(car._tipPull || 0);
        rec.tipRun = { t: +state.t.toFixed(2), car: rec.id, index, speed: +speed.toFixed(1),
          origin: Math.abs(car.roll.w) > 0.3 ? 'trip' : 'pull', pull: +pull.toFixed(2),
          point: +point.toFixed(2), touch: state.t - rec.hitT < 1.0, air: state.t - rec.airT < 0.5,
          surface: car.surface ? (car.surface.id || car.surface.name || '') : '', outcome: 'saved', cg: rec.cg, trace: rec.ring ? rec.ring.slice() : null };
        state.events.push(rec.tipRun);
      } else if (phase === 'rolling' && rec.prevPhase === 'tipping' && rec.tipRun) {
        rec.tipRun.outcome = 'rolled';
      } else if (phase === 'rolling' && rec.prevPhase === 'none') {
        state.events.push({ t: +state.t.toFixed(2), car: rec.id, index, speed: +speed.toFixed(1),
          origin: 'direct', touch: state.t - rec.hitT < 1.0, air: state.t - rec.airT < 0.8,
          surface: car.surface ? (car.surface.id || car.surface.name || '') : '', outcome: 'rolled', cg: rec.cg, trace: rec.ring ? rec.ring.slice() : null });
      } else if (phase === 'none' && rec.prevPhase === 'tipping' && rec.tipRun) {
        rec.tipRun.outcome = 'saved';
      }
      if (phase === 'none' || phase === 'rolling') { /* keep */ }
      rec.prevPhase = phase;
      rec.lastPull = car._tipPull || 0;
      rec.rolls = car._rolls || 0;
      // laps by progress
      const prog = car._prog;
      if (typeof prog === 'number' && isFinite(prog)) {
        const lap = Math.floor(prog / total());
        if (lap > rec.lastLap) {
          rec.laps.push(+(state.t - rec.lapT).toFixed(2));
          rec.lapT = state.t;
          rec.lastLap = lap;
          if (lap >= laps && rec.finish == null) rec.finish = +state.t.toFixed(2);
        }
      }
    });
  };
  window.__watch = (frames) => {
    for (let frame = 0; frame < frames; frame++) {
      window.__rt.step(1);
      state.t += 1 / 60;
      state.frames++;
      sample();
      if (game.ai.length && state.cars.length && state.cars.every((rec, at) => at === 0 || rec.finish != null)) return true;
    }
    return false;
  };
}

/** Page side: the cars' standing facts after the race. */
function finalFacts() {
  const state = window.__watchState, game = window.__game;
  return { t: state.t, events: state.events, spinEvents: state.spinEvents, weather: { tempC: game.weather.tempC, trackC: game.weather.trackC, kind: game.weather.kind }, cars: state.cars.map((rec, index) => {
    const entry = index === 0 ? { car: game.car } : game.ai[index - 1];
    return { index, id: rec.id, laps: rec.laps, finish: rec.finish, rolls: rec.rolls, spins: rec.spins,
      contacts: rec.contacts, secRace: rec.secRace, ratio: rec.ratioN ? rec.ratioSum / rec.ratioN : 0, overT: rec.overT, secRoll: rec.secRoll, secSpin: rec.secSpin, secOff: rec.secOff, secHit: rec.secHit, startHits: rec.startHits, bill: rec.bill, jumps: rec.jumps, traits: rec.traits, cg: rec.cg, track: rec.track,
      prog: entry.car._prog || 0 };
  }) };
}

const srv = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const page = await openPage(browser, srv.url, level, errors, SKIP);
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate((seed) => window.__rt.seed(seed), +seedArg);
  await page.evaluate(async ([id, car, laps, count, diff, stop, cold]) => {
    const { mixTune } = await import('/src/menu/rankrow.ts');
    window.__game.launch(id, car, { ai: count, diff, aiCars: 'class', laps,
      ...(cold ? { weather: { mode: 'dry', season: 0 } } : {}), aiTune: mixTune(diff, stop, count) });
  }, [level, playerCar, +lapsArg, +countArg, +diffArg, +stopArg, !!process.env.COLD]);
  await page.waitForTimeout(400);
  await page.evaluate(installDriver);
  await page.evaluate(installWatch, +lapsArg);
  let done = false;
  for (let second = 0; second < CAP_S && !done; second += 10) done = await page.evaluate(() => window.__watch(600));
  const facts = await page.evaluate(finalFacts);
  facts.done = done;
  facts.params = { level, playerCar, seed: +seedArg, laps: +lapsArg, count: +countArg, diff: +diffArg,
    stop: +stopArg, query: SKIP };
  facts.errors = errors;
  fs.writeFileSync(out, JSON.stringify(facts));
  console.log('RESULT ' + JSON.stringify(facts));
  const rolled = facts.events.filter((one) => one.outcome === 'rolled').length;
  console.log(`${level} ${playerCar} seed ${seedArg}: ${facts.t.toFixed(0)} s, done ${done},`
    + ` events ${facts.events.length}, rolled ${rolled}, errors ${errors.length}`);
} finally {
  await browser.close();
  srv.stop();
}
