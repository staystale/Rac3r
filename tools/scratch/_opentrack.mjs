// _opentrack.mjs - OPEN TRACK on the real game page (?opentrack), fake clock, nothing drawn: the
// class's cars lap round a player driven by the game's AI from the pit box (or the roadside); counts
// cars swapped, AI put-backs (a jump of 8 m or more in a step), AI-AI contacts (and those on the
// pit lane), cars appearing or vanishing on the track within 150 m of the player, the closest an
// AI car passes as the player leaves the pits, and the player's laps, catches and held-up time.
//   CHECK_PORT=8191 node tools/scratch/_opentrack.mjs LEVEL CAR [MINUTES] [SEED] [PACE]
// PACE: the player driver's pace dial 0..1 (default 0.5); OFF=1: the switch off (a control run)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, SETTLE_MS } from '../lib/determinism.mjs';

const [level = 'thruston', car = 'hatch-rwd', minutes = '10', seed = '7', pace = '0.5', share = '1'] =
  process.argv.slice(2);
const off = !!process.env.OFF;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const errors = [];
try {
  const page = await openPage(browser, server.url, level, errors,
    '&skip=world,ground,car' + (off ? '' : '&opentrack=1'));
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((value) => window.__rt.seed(value), +seed);
  await page.evaluate(async ([id, carId]) => {
    const { openTuneOf } = await import('/src/game/opentrack.ts');
    window.__game.launch(id, carId, { openTrack: true, ai: 0, aiCars: 'class', diff: 1, laps: 0,
      aiTune: openTuneOf(1), testDrive: true, time: 12 });
  }, [level, car]);
  await page.waitForTimeout(SETTLE_MS);
  const stats = await page.evaluate(async ([mins, playerPace, playerShare]) => {
    const game = window.__game;
    const { createAIDriver } = await import('/src/ai/circuit.ts');
    const { aiTraits } = await import('/src/ai/traits.ts');
    const { tuneOf } = await import('/src/ai/tune.ts');
    const { branchesOf, looseBandOf, racingLine, nearestIdx } = await import('/src/ai/line.ts');
    const { onPitLane } = await import('/src/world/pitlane.ts');
    const { carContact } = await import('/src/contact.ts');
    const { OPEN_STATS } = await import('/src/game/opentrack.ts');
    const level = game.level, pits = level.pits;
    const tune = { ...tuneOf(1), pace: playerPace };
    const driver = createAIDriver(level, aiTraits(1, 0, 6, 99, tune));
    if (pits) {
      const line = racingLine(level, looseBandOf(level, driver.traits.skill));
      const branch = branchesOf(level, line).pit, boxIndex = pits.boxes.length - 1;
      game.car._pitPick = boxIndex;
      driver.state.path = branch;
      driver.state.i = nearestIdx(branch.pts, game.car.x, game.car.y);
      driver.state.pit = { plan: 99, decLap: 99, want: false, done: true, phase: 'out', until: 0,
        boxI: driver.state.i };
    }
    let drive = true;
    // (a slower human: over `playerShare` of the driver's target speed it lifts and brakes a little)
    game.input.update = (dt) => {
      const want = drive ? driver.drive(game.car, Math.max(dt, 1 / 120), {
        cars: game.ai.map((one) => one.car), hold: false, lap: 1, laps: 99,
        pits: { on: !!pits, compulsory: false } }) : {};
      if (playerShare < 1 && Math.hypot(game.car.vx, game.car.vy) > playerShare * driver.state.vT) {
        want.throttle = 0;
        want.brake = Math.max(want.brake || 0, 0.15);
      }
      return { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...want, reverse: 0, shiftUp: false,
        shiftDown: false };
    };
    const total = level.subtrack.totalDist;
    const out = { level: level.id, car: game.car.spec.id, ai: game.ai.length, pits: !!pits,
      jumps: 0, aiContacts: 0, pitContacts: 0, vanishNear: 0, appearNear: 0, swapsNearInBox: 0,
      log: [], hard: [], minPassM: 1e9, minPassAt: 0, passes: 0, heldS: 0, lapTimes: [], moved: false,
      carsSeen: new Set(), pageT: 0, you: [], aiLaps: [] };
    const lapAt = new Map();
    const ids = new Map(), last = new Map(), touch = new Map(), episodes = [], side = new Map();
    let nextId = 1, lastLap = game.lap.lap, lapStart = 0, movedAt = -1;
    const idOf = (obj) => { if (!ids.has(obj)) ids.set(obj, nextId++); return ids.get(obj); };
    let known = game.ai.map((one) => one.car);
    for (let frame = 0; frame < mins * 3600; frame++) {
      window.__rt.step(1);
      const now = frame / 60, you = game.car;
      const speed = Math.hypot(you.vx, you.vy);
      if (movedAt < 0 && speed > 1) movedAt = now;
      // swaps: an entry whose car changed
      const cars = game.ai.map((one) => one.car);
      cars.forEach((each, index) => {
        out.carsSeen.add(each.spec.id.split('#')[0]);
        if (known[index] && known[index] !== each) {
          const old = known[index], near = Math.hypot(old.x - you.x, old.y - you.y) < 150;
          const onLane = !!pits && onPitLane(level, old.x, old.y);
          if (near && !onLane) { out.vanishNear++; out.appearNear++; }
          if (near && onLane) out.swapsNearInBox++;
        }
        const was = last.get(each);
        if (was && Math.hypot(each.x - was.x, each.y - was.y) > 8) out.jumps++;
        last.set(each, { x: each.x, y: each.y });
      });
      known = cars;
      // contacts between AI: an episode ends after 1 s apart; its worst closing speed counts
      for (let first = 0; first < cars.length; first++) for (let second = first + 1; second < cars.length; second++) {
        const one = cars[first], two = cars[second];
        if (Math.hypot(one.x - two.x, one.y - two.y) > 7) continue;
        const key = idOf(one) + ':' + idOf(two), rel = Math.hypot(one.vx - two.vx, one.vy - two.vy);
        if (!carContact(one, two)) continue;
        const episode = touch.get(key);
        if (!episode || now - episode.last > 1) {
          const inPits = !!pits && onPitLane(level, one.x, one.y) && onPitLane(level, two.x, two.y);
          const fresh = { last: now, worst: rel, inPits };
          touch.set(key, fresh);
          episodes.push(fresh);
          if (inPits && out.log.length < 12) out.log.push([+now.toFixed(1), +rel.toFixed(1), Math.round(one.x), Math.round(one.y), +Math.hypot(one.vx, one.vy).toFixed(1), +Math.hypot(two.vx, two.vy).toFixed(1)]);
        } else {
          episode.last = now;
          if (rel > 3 && episode.worst <= 3 && out.hard.length < 14) out.hard.push([+now.toFixed(1), +rel.toFixed(1), Math.round(one.x), Math.round(one.y), +Math.hypot(one.vx, one.vy).toFixed(1), +Math.hypot(two.vx, two.vy).toFixed(1), !!pits && onPitLane(level, one.x, one.y), Math.round(Math.hypot(one.x - you.x, one.y - you.y))]);
          episode.worst = Math.max(episode.worst, rel);
        }
      }
      // contacts with YOU: who comes from where, how fast (positions in your frame)
      for (const each of cars) {
        if (Math.hypot(each.x - you.x, each.y - you.y) > 7) continue;
        const key = 'you:' + idOf(each), episode = touch.get(key);
        if (!carContact(you, each)) continue;
        if (episode && now - episode.last <= 1) { episode.last = now; continue; }
        touch.set(key, { last: now });
        const cos = Math.cos(you.heading), sin = Math.sin(you.heading), dx = each.x - you.x, dy = each.y - you.y;
        const along = dx * cos + dy * sin, across = -dx * sin + dy * cos, dist = Math.hypot(dx, dy) || 1;
        const closing = -((each.vx - you.vx) * dx + (each.vy - you.vy) * dy) / dist;
        out.you.push({ t: +now.toFixed(1), sinceMove: movedAt < 0 ? -1 : +(now - movedAt).toFixed(1),
          who: along < -1 ? 'AI BEHIND hit you' : along > 1 ? 'you hit AI ahead' : 'side',
          along: +along.toFixed(1), across: +across.toFixed(1), closing: +closing.toFixed(1),
          you: +speed.toFixed(1), ai: +Math.hypot(each.vx, each.vy).toFixed(1),
          lane: !!pits && onPitLane(level, you.x, you.y), model: each.spec.id.split('#')[0],
          drv: (() => { const st = game.ai.find((one) => one.car === each)?.drv; return st && { gap: st.traits.followGap, follow: st.state.follow, why: st.state.followWhy, vT: +(st.state.vT || 0).toFixed(1), atk: !!st.state.atk }; })() });
      }
      for (const each of cars) {
        if (each._prog === undefined) continue;
        const lapNo = Math.floor(each._prog / total), mark = lapAt.get(each);
        if (mark === undefined) lapAt.set(each, { lapNo, t: now });
        else if (lapNo > mark.lapNo) {
          if (now - mark.t < 200 && mark.t > 0) out.aiLaps.push(+(now - mark.t).toFixed(1));
          lapAt.set(each, { lapNo, t: now });
        }
      }
      // the pass as you leave the pits: the closest an AI car gets in the 40 s after you move
      if (movedAt >= 0 && now - movedAt < 40) for (const each of cars) {
        const gap = Math.hypot(each.x - you.x, each.y - you.y);
        if (gap < out.minPassM) { out.minPassM = gap; out.minPassAt = +(now - movedAt).toFixed(1); }
      }
      // catches: an AI car goes from ahead of you to behind you within 80 m
      for (const each of cars) {
        if (each._prog === undefined || you._prog === undefined) continue;
        const gap = each._prog - you._prog, before = side.get(each);
        if (before !== undefined && before > 0 && gap <= 0 && Math.abs(gap) < 80
          && Math.abs(before) < 80) out.passes++;
        side.set(each, gap);
      }
      if (driver.state.follow && speed > 5) out.heldS += 1 / 60;
      if (game.lap.lap !== lastLap) {
        if (game.lap.lastTime) out.lapTimes.push(+game.lap.lastTime.toFixed(1));
        lastLap = game.lap.lap;
      }
    }
    out.aiLapMedian = out.aiLaps.length ? out.aiLaps.slice().sort((a, b) => a - b)[out.aiLaps.length >> 1] : 0;
    out.aiLapMin = out.aiLaps.length ? Math.min(...out.aiLaps) : 0;
    out.aiLapN = out.aiLaps.length; delete out.aiLaps;
    out.aiContacts = episodes.length;
    out.pitContacts = episodes.filter((one) => one.inPits).length;
    out.hardContacts = episodes.filter((one) => one.worst > 3).length;
    out.laps = game.lap.lap;
    out.best = game.lap.bestTime && +game.lap.bestTime.toFixed(1);
    out.swaps = OPEN_STATS.swaps; out.swapsInPlace = OPEN_STATS.swapsInPlace;
    out.swapsSeen = OPEN_STATS.swapsSeen;
    out.models = out.carsSeen.size; delete out.carsSeen;
    out.heldS = +out.heldS.toFixed(1); out.minPassM = +out.minPassM.toFixed(1);
    out.playerDamageHits = game.car.dmgHits || 0;
    out.laneLimit = total;
    return out;
  }, [+minutes, +pace, +share]);
  console.log(JSON.stringify(stats));
  console.log('page errors:', errors.length, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  server.stop();
}
