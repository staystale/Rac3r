// _followdiag.mjs - MEASURE (?hairpinfollow, owner 12-01): following in traffic and into
// hairpins. The real game, deterministic, nothing drawn, your car on ?autopilot, AI 19 (20
// cars), the race's weather (WEATHER=rain, SEASON), the switches through RAC3R_QUERY. Per run, over
// the AI:
// - IN TRAFFIC: an AI at 5 m/s+ with a car within 30 m ahead in its lane (2.5 m across) - the
//   brake light's time there (brake > 0.05, render/cars.ts lights it from 0.05), per car a minute
//   in traffic, the mean and the worst car; and of it the time its own plan alone would not brake
//   (state.vPlan over its speed + 0.3 m/s: the brake is for the car), by the follow cap's reason;
// - HAIRPINS (line radius under HAIRPIN_R m): each AI coming into one with a car 25 m or less
//   ahead in its lane, how often on another line (2 m+ across) at the tightest point; each touch
//   there into a car ahead (damage hits up, a car within 6 m ahead) - closing speed, same line;
// - CONTACTS: every damage hit with another car within 6 m, anywhere;
// - LAPS: each AI's full laps (from its first line crossing), the mean lap time; the mean
//   distance covered, and the lap time it is worth (a lap's length x SECONDS / that distance).
// [LEVEL=dongington] [CAR=hatch-rwd] [SECONDS=180] [SEED=1] [WEATHER] [SEASON=2] [HAIRPIN_R=35]
// [CHECK_PORT] [RAC3R_QUERY]   node tools/scratch/_followdiag.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'dongington', CAR = process.env.CAR || 'hatch-rwd';
const SECONDS = Number(process.env.SECONDS || 180), SEED = Number(process.env.SEED || 1);
const HAIRPIN_R = Number(process.env.HAIRPIN_R || 35), CHUNK = 600;
const SKIP = '&skip=world,ground,car&autopilot=1' + extraQuery();

/** Page side: one frame of every AI. */
function tickFollow() {
  const log = window.__fd, game = window.__game, racers = game.ai, frameS = 1 / 60;
  log.t += frameS;
  const frameOf = (car, other) => {
    const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
    const dx = other.x - car.x, dy = other.y - car.y;
    return { along: dx * cos + dy * sin, across: -dx * sin + dy * cos, gap: Math.hypot(dx, dy) };
  };
  for (const entry of racers) {
    const car = entry.car, state = entry.drv.state, path = state.path;
    let mine = log.cars.get(entry);
    if (!mine) {
      mine = { inPin: false, pinAhead: null, hits: car.dmgHits || 0, trafficS: 0, brakeS: 0,
        lapN: null, lapAt: null, laps: [] };
      log.cars.set(entry, mine);
    }
    // laps: from the first line crossing
    if (car._prog !== undefined) {
      const lapN = Math.floor(car._prog / log.total);
      if (mine.lapN != null && lapN > mine.lapN) {
        if (mine.lapAt != null) mine.laps.push(log.t - mine.lapAt);
        mine.lapAt = log.t;
      }
      mine.lapN = lapN;
    }
    const hits = car.dmgHits || 0, hitNow = hits > mine.hits;
    mine.hits = hits;
    let touched = null;
    if (hitNow) {
      for (const other of racers) {
        if (other === entry) continue;
        const near = frameOf(car, other.car);
        if (near.gap < 6) { touched = { other, near }; break; }
      }
      if (touched) log.contacts++;
    }
    if (!path || !path.closed || state.i == null) continue;
    const speed = Math.hypot(car.vx, car.vy);
    let ahead = null;
    for (const other of racers) {
      if (other === entry) continue;
      const near = frameOf(car, other.car);
      if (near.along > 0 && near.along < 40 && Math.abs(near.across) < 2.5
        && (!ahead || near.gap < ahead.near.gap)) ahead = { other, near };
    }
    // in traffic
    if (speed > 5 && ahead && ahead.near.along < 30) {
      const lit = (car.brakeLight || 0) > 0.05;
      mine.trafficS += frameS;
      log.trafficS += frameS;
      if (lit) {
        mine.brakeS += frameS;
        log.brakeS += frameS;
        if ((state.vPlan ?? 0) > speed + 0.3) {
          log.forCarS += frameS;
          // why: the follow cap's reason
          const key = state.follow ? state.followWhy || 'follow' : 'no cap';
          log.forWhy[key] = (log.forWhy[key] || 0) + frameS;
        }
      }
    }
    // the hairpins
    const R = path.pts[state.i].R || 1e9, inPin = R < window.__fdPinR;
    if (inPin && !mine.inPin) {
      mine.pinAhead = ahead && ahead.near.along < 25 ? ahead.other : null;
      mine.pinMinR = Infinity;
      if (mine.pinAhead) log.pinFollow++;
    }
    if (inPin && mine.pinAhead && R < mine.pinMinR) {
      mine.pinMinR = R;
      mine.pinApexLat = Math.abs(frameOf(car, mine.pinAhead.car).across);
    }
    if (!inPin && mine.inPin && mine.pinAhead) {
      if (mine.pinApexLat >= 2) log.pinOtherLine++;
      mine.pinAhead = null;
    }
    mine.inPin = inPin;
    if (touched && inPin && touched.near.along > 0) {
      const cos = Math.cos(car.heading), sin = Math.sin(car.heading), other = touched.other.car;
      const closing = (car.vx - other.vx) * cos + (car.vy - other.vy) * sin;
      log.pinHits.push({ closing: closing * 3.6, sameLine: Math.abs(touched.near.across) < 1.5 });
    }
  }
}

/** Page side: step frames. */
function stepFollow(count) {
  for (let frame = 0; frame < count; frame++) {
    window.__rt.step(1);
    window.__fdTick();
  }
}

/** Page side: the run's numbers. */
function readFollow() {
  const log = window.__fd, perCar = [], laps = [];
  let dist = 0, count = 0;
  for (const [entry, mine] of log.cars) {
    if (mine.trafficS > 5) perCar.push(60 * mine.brakeS / mine.trafficS);
    laps.push(...mine.laps);
    dist += entry.car._prog || 0;
    count++;
  }
  return { trafficS: log.trafficS, brakeS: log.brakeS, forCarS: log.forCarS, perCar, forWhy: log.forWhy,
    pinFollow: log.pinFollow, pinOtherLine: log.pinOtherLine, pinHits: log.pinHits,
    contacts: log.contacts, laps, dist: dist / Math.max(1, count), total: log.total,
    query: location.search };
}

const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, LEVEL_ID, errors, SKIP);
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate((seed) => window.__rt.seed(seed), SEED);
  await page.evaluate(launchLevel, [LEVEL_ID, { car: CAR, ai: 19, laps: 30,
    ...(process.env.WEATHER ? { weather: { mode: process.env.WEATHER,
      season: +(process.env.SEASON || 2) } } : {}) }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(async (pinR) => {
    const world = await import('/src/world/state.ts');
    window.__fdPinR = pinR;
    window.__fd = { t: 0, total: world.LEVEL.subtrack.totalDist, trafficS: 0, brakeS: 0,
      forCarS: 0, forWhy: {}, pinFollow: 0, pinOtherLine: 0, pinHits: [], contacts: 0, cars: new Map() };
  }, HAIRPIN_R);
  await page.evaluate(`window.__fdTick = ${tickFollow.toString()};`);
  for (let done = 0; done < SECONDS * 60; done += CHUNK) {
    await page.evaluate(stepFollow, Math.min(CHUNK, SECONDS * 60 - done));
  }
  const out = await page.evaluate(readFollow);
  const mean = (list) => list.reduce((sum, value) => sum + value, 0) / Math.max(1, list.length);
  const hits = out.pinHits;
  const result = {
    level: LEVEL_ID, seed: SEED, weather: process.env.WEATHER || 'dry',
    switches: process.env.RAC3R_QUERY || '-',
    trafficS: Math.round(out.trafficS), brakePct: +(100 * out.brakeS / Math.max(1, out.trafficS))
      .toFixed(1), forCarPct: +(100 * out.forCarS / Math.max(1, out.trafficS)).toFixed(1),
    brakeSperMin: +mean(out.perCar).toFixed(1), worstCar: +Math.max(0, ...out.perCar).toFixed(1),
    pinFollow: out.pinFollow, pinSplit: out.pinOtherLine, pinTouches: hits.length,
    pinSameLine: hits.filter((one) => one.sameLine).length,
    pinClosing: +mean(hits.map((one) => one.closing)).toFixed(1), contacts: out.contacts,
    laps: out.laps.length, lapS: +mean(out.laps).toFixed(2), distM: Math.round(out.dist),
    lapEqS: +(out.total * SECONDS / Math.max(1, out.dist)).toFixed(1),
    errors: errors.slice(0, 2).join(' | ') || 'none',
  };
  console.log('RESULT ' + JSON.stringify(result));
  const whys = Object.entries(out.forWhy).sort((one, two) => two[1] - one[1]).slice(0, 10);
  console.log('FORCAR ' + whys.map(([key, value]) => key + ' ' + value.toFixed(1) + ' s').join('; '));
} finally {
  await browser.close();
  server.stop();
}
