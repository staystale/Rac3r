// _resetdriven.mjs - THE RESET GOES BACK ONLY ONTO ROAD DRIVEN THIS LAP (?resetdriven; owner 11-23),
// in the real game (scratch). On a level, a race with one AI (the race order stepped):
//   CUT - the player put on the road and walked 40 m along it (the record following), then put off
//     the road and onto another part of the lap that lies near in space but far on round the lap
//     (a cut), then reset: where does it land, round the lap, against where it left the road?
//   CROSSINGS - the player driven round on the demo driver; at each crossing (the bridge's road
//     over and under, a crossing on the ground) a reset: does it land behind the car's own progress
//     on its own leg, or on the other leg?
//   JOKER (a level with one) - the player put on the joker lane's middle, then reset: on the lane?
// node tools/scratch/_resetdriven.mjs level query   (env RAC3R_QUERY adds e.g. resetdriven=1)
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const [level = 'thruston', query = ''] = process.argv.slice(2);
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&noaudio=1&${query}${extraQuery()}`);
  await page.mouse.click(400, 200);
  await page.waitForTimeout(1200);
  // (env RX=1: a race - a cut penalised in time, the car left where it cut to)
  await page.evaluate(([lv, rx]) => window.__game.launch(lv, window.__game.car.spec.id,
    { ai: 1, laps: 9, rx }), [level, process.env.RX === '1']);
  await page.waitForTimeout(6000);
  // ---- CUT
  const cut = await page.evaluate(async ([gainMin, apartMax]) => {
    const game = window.__game, sub = game.level.subtrack, total = sub.totalDist, pts = sub.pts;
    const { queriesAt, querySubtrack } = await import('/src/world/tyrewall.ts');
    const { queryLevelOf } = await import('/src/world/trackunder.ts');
    const lapDistOf = (car) => {
      const was = queriesAt(queryLevelOf(car));
      const hit = querySubtrack(sub, car.x, car.y);
      queriesAt(was);
      return hit.trackDist;
    };
    // (no pair near a crossing: there the two legs share a place)
    const ways = (game.level.crossings || []).map((way) => [way.ax + way.dirX * way.length / 2,
      way.ay + way.dirY * way.length / 2]);
    const clear = (pt) => ways.every(([x, y]) => Math.hypot(pt.x - x, pt.y - y) > 70);
    const pointAt = (dist) => { let best = pts[0]; for (const pt of pts) if (pt.dist <= dist) best = pt; return best; };
    const ahead = (from, onto) => ((onto - from) % total + total * 1.5) % total - total / 2;
    // the pair: a stretch's start and a place 150 m+ on round the lap (less than half a lap)
    // within 45 m of it in space - the cut
    let pair = null;
    for (const from of pts) {
      if (from.dist < 60) continue;
      for (const onto of pts) {
        const gain = ahead(from.dist, onto.dist);
        if (gain < gainMin || Math.hypot(onto.x - from.x, onto.y - from.y) > apartMax) continue;
        if (!clear(from) || !clear(onto)) continue;
        const apart = Math.hypot(onto.x - from.x, onto.y - from.y);
        if (!pair || gain - apart > pair.gain - pair.apart) pair = { from: from.dist, onto: onto.dist, gain, apart };
      }
    }
    if (!pair) return { none: true };
    const put = async (dist, off) => {
      const point = pointAt(dist);
      Object.assign(game.car, { x: point.x + point.nx * off, y: point.y + point.ny * off,
        heading: point.heading, vx: 0, vy: 0, yawRate: 0 });
      await new Promise((done) => setTimeout(done, 120));
    };
    const start = pair.from - 40;
    await put(start, 1);
    // (the record taken up where the walk starts, as if the car had driven there)
    game.car._driven = null;
    for (let along = 0; along <= 40; along += 4) await put(start + along, 1);
    const left = pair.from;
    const middle = pointAt(pair.from), target = pointAt(pair.onto);
    Object.assign(game.car, { x: (middle.x + target.x) / 2, y: (middle.y + target.y) / 2 });
    await new Promise((done) => setTimeout(done, 200));
    await put(pair.onto, 1);
    await put(pair.onto + 3, 1);
    const { FIX } = await import('/src/core/fixes.ts');
    const record = game.car._driven ? Math.round(game.car._driven.dist) : null;
    game.reset();
    await new Promise((done) => setTimeout(done, 100));
    const resetAt = lapDistOf(game.car);
    return { switch: FIX.resetdriven, record, left: Math.round(left), cutTo: Math.round(pair.onto),
      gain: Math.round(pair.gain), apart: Math.round(pair.apart), resetAt: Math.round(resetAt),
      behindLeft: Math.round(ahead(resetAt, left)) };
  }, [+(process.env.GAIN_MIN || 80), +(process.env.APART_MAX || 60)]);
  console.log('CUT', JSON.stringify(cut));
  // ---- CROSSINGS: driven round, a reset at each
  const crossings = await page.evaluate(async () => {
    const game = window.__game, sub = game.level.subtrack, total = sub.totalDist, pts = sub.pts;
    const auto = await import('/src/ai/autodrive.ts');
    const { atGradeCrossing } = await import('/src/world/gradecross.ts');
    const { queriesAt, querySubtrack } = await import('/src/world/tyrewall.ts');
    const { queryLevelOf } = await import('/src/world/trackunder.ts');
    const lapDistOf = (car) => {
      const was = queriesAt(queryLevelOf(car));
      const hit = querySubtrack(sub, car.x, car.y);
      queriesAt(was);
      return hit.trackDist;
    };
    const ahead = (from, onto) => ((onto - from) % total + total * 1.5) % total - total / 2;
    const out = [];
    const driveTo = async (want, label) => {
      const driver = auto.createAutoDriver(sub);
      game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
      for (let wait = 0; wait < 900; wait++) {
        await new Promise((done) => setTimeout(done, 50));
        if (want()) {
          const was = ((game.car._prog ?? 0) % total + total) % total, crossing = game.car.crossing ?? -1;
          const before = { x: game.car.x, y: game.car.y };
          game.reset();
          await new Promise((done) => setTimeout(done, 80));
          const now = ((game.car._prog ?? 0) % total + total) % total;
          const resetAt = lapDistOf(game.car), best = { dist: resetAt };
          out.push({ label, crossing, progressAt: Math.round(was), resetAt: Math.round(resetAt),
            movedM: Math.round(Math.hypot(game.car.x - before.x, game.car.y - before.y)),
            behindM: Math.round(ahead(best.dist, was)) });
          game.input.update = () => ({ throttle: 0, brake: 1, steer: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
          return;
        }
      }
      out.push({ label, none: true });
    };
    if ((game.level.crossings || []).length) {
      const ways = game.level.crossings.map((way) => [way.ax + way.dirX * way.length / 2,
        way.ay + way.dirY * way.length / 2]);
      const atMiddle = () => ways.some(([x, y]) => Math.hypot(game.car.x - x, game.car.y - y) < 8);
      await driveTo(() => atMiddle() && (game.car.crossing ?? -1) >= 0, 'at the middle, on the crossing');
      await new Promise((done) => setTimeout(done, 500));
      await driveTo(() => atMiddle() && (game.car.crossing ?? -1) < 0, 'at the middle, on the ground leg');
      await new Promise((done) => setTimeout(done, 500));
      await driveTo(() => (game.car.crossing ?? -1) >= 0, 'the next crossing');
    }
    if ((game.level.gradeCrossings || []).length) {
      await driveTo(() => atGradeCrossing(game.level, game.car.x, game.car.y), 'at the crossing on the ground');
      await new Promise((done) => setTimeout(done, 500));
      await driveTo(() => atGradeCrossing(game.level, game.car.x, game.car.y), 'the next time there');
    }
    return out;
  });
  for (const row of crossings) console.log('CROSSING', JSON.stringify(row));
  // ---- JOKER
  const joker = await page.evaluate(async () => {
    const game = window.__game;
    if (!game.level.joker) return null;
    const { jokerLane, lanePose, laneSpot } = await import('/src/world/joker.ts');
    const lane = jokerLane(game.level);
    if (!lane) return null;
    const mid = lane.len ? lane.len / 2 : 40;
    for (let along = mid - 20; along <= mid; along += 4) {
      const pose = lanePose(lane, along);
      Object.assign(game.car, { x: pose.x, y: pose.y, heading: pose.heading, vx: 0, vy: 0 });
      await new Promise((done) => setTimeout(done, 120));
    }
    game.reset();
    await new Promise((done) => setTimeout(done, 80));
    const spot = laneSpot(lane, game.car.x, game.car.y);
    return { onLane: Math.abs(spot.off) <= lane.width / 2 + 0.6, along: Math.round(spot.along),
      leftAt: Math.round(mid), off: +spot.off.toFixed(1) };
  });
  console.log('JOKER', JSON.stringify(joker));
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 3).join(' | ') : 'errors none');
} finally {
  await browser.close();
  server.stop();
}
