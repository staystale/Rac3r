// n28-ardsroom.mjs - WHO HITS WHOM ON THE ARDS LAP: whole tries of a leg as the ARDS sheet launches
// it (the mission's own rules end them), on the real page with a fake clock, nothing drawn. Drivers
// (s = the game's AI of that difficulty; "r" = told to leave room: it hangs back behind a car and
// passes on a straight only, when there is a car's width beside it):
// EXTRA=lowstay,fairtouch adds switches.
//   node tools/scratch/n28-ardsroom.mjs [LEVELS] [DRIVERS=s3,s3t,s3r,s1,s1r] [SEEDS=8] ; env CONC, MAX_MIN,
// FROM (the first seed)
// (every frame is 1/60 s of the fake clock, so the PC's frame rate cannot matter; "t" = steered ten
// times a second only, as on a page that draws 10 frames a second)
// "-c44": the lent car's centre of gravity at 0.44 m; "-u5": its SUSPENSION at 5; "-g": it
// never lifts by grip alone, as a tall-vehicles-only rule would have it (measuring only). "s3x": no traffic.
// TRY lines: how each ended, and at a touch the two cars over the last second. SPOT lines: the
// traffic's speed and place across the road at the Brands corner of the 12-27 drives.
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, SETTLE_MS } from '../lib/determinism.mjs';
import { ARDS_LEGS } from '../../src/missions/ardsdata.ts';
import { LINK_NAMES } from './n28-link.mjs';

const [only = 'brands-snatch-indy,castle-cum,thruston', drivers = 's3,s3t,s3r,s1,s1r', seeds = '8'] = process.argv.slice(2);
const legs = only.split(',').map((id) => ARDS_LEGS.find((leg) => leg.levelId === id)), jobs = [];
for (let seed = +(process.env.FROM || 1); seed <= +seeds; seed++) for (const leg of legs) for (const who of drivers.split(',')) jobs.push({ leg, who, seed: seed * 7 });
const T0 = Date.now(), errors = [], rows = [];
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const SWITCHES = '&skip=world,ground,car' + [...LINK_NAMES, 'advlessons2', ...(process.env.EXTRA || '').split(',').filter(Boolean)].map((name) => '&' + name + '=1').join('');

async function runTry({ leg, who, seed }) {
  const page = await openPage(browser, server.url, leg.levelId, errors, SWITCHES, 1);
  try {
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate((value) => window.__rt.seed(value), seed);
    await page.evaluate(async (one) => {
      const { openTuneOf } = await import('/src/game/opentrack.ts');
      window.__game.launch(one.levelId, one.car, { mission: one.id, testDrive: true, time: 12, levels: one.levels, tyre: one.tyre,
        openTrack: true, aiCars: 'class', diff: 1, aiTune: openTuneOf(1), aiUp: { steps: one.trafficSteps, ahead: 0, inClass: true } });
    }, { ...leg, levels: { ...leg.levels, suspension: +(/-u(\d)/.exec(who)?.[1] ?? leg.levels.suspension) } });
    await page.waitForTimeout(SETTLE_MS);
    return await page.evaluate(async ([skill, hasRoom, isTen, persona, target, withJolts, cg, isTallOnly, isClear]) => {
      const game = window.__game, eng = await import('/src/missions/engine.ts');
      const { createAIDriver } = await import('/src/ai/circuit.ts');
      const { aiTraits } = await import('/src/ai/traits.ts');
      const { branchesOf, looseBandOf, racingLine, nearestIdx } = await import('/src/ai/line.ts');
      const { onTrack, querySubtrack } = await import('/src/lab.ts');
      const level = game.level, sub = level.subtrack, total = sub.totalDist, pits = level.pits, you = game.car;
      const driver = (isClear && (game.ai.length = 0), isTallOnly && (you.spec = { ...you.spec, tipGive: -2 }), cg && (you.spec = { ...you.spec, cg }), createAIDriver)(level, aiTraits(skill, 0, 6, persona));
      const branch = pits && branchesOf(level, racingLine(level, looseBandOf(level, driver.traits.skill))).pit;
      if (branch) {
        you._pitPick = pits.boxes.length - 1;
        driver.state.path = branch;
        driver.state.i = nearestIdx(branch.pts, you.x, you.y);
        driver.state.pit = { plan: 99, decLap: 99, want: false, done: true, phase: 'out', until: 0, boxI: driver.state.i };
      }
      const wrap = (gap) => ((gap % total) + total * 1.5) % total - total / 2;
      const place = (car) => { const hit = querySubtrack(sub, car.x, car.y); return { s: hit.trackDist, off: hit.side === 'left' ? hit.dist : -hit.dist, v: Math.hypot(car.vx, car.vy) }; };
      const turnAhead = (s, far) => {
        const from = onTrack(sub, s, 0, {}).rot;
        let most = 0;
        for (let d = 15; d <= far; d += 15) { const turn = onTrack(sub, (s + d) % total, 0, {}).rot - from; most = Math.max(most, Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)))); }
        return most * 180 / Math.PI;
      };
      let held = 0;
      const leaveRoom = (out, dt) => {
        const me = place(you), isStraight = turnAhead(me.s, 90) < 12;
        let cap = Infinity;
        for (const { car } of game.ai) {
          const it = place(car), gap = wrap(it.s - me.s), beside = Math.abs(it.off - me.off), room = 9 + 0.9 * me.v;
          if (gap <= 0 || gap > room) continue;
          if (isStraight && (gap > 14 || beside > 2.8)) continue;
          if (gap < 5 && beside > 2.2) continue;   // (already alongside)
          cap = Math.min(cap, Math.max(0, it.v + (gap - room) * 0.4));
        }
        if (me.v <= cap) return out;
        held += dt;
        return { ...out, throttle: 0, brake: Math.max(out.brake || 0, me.v > cap + 0.7 ? Math.min(1, 0.25 + (me.v - cap - 0.7) * 0.15) : 0) };
      };
      let calls = 0, kept = null;
      game.input.update = (dt) => {
        if (isTen && calls++ % 6) return kept;
        const out = driver.drive(you, Math.max(isTen ? 0.1 : dt, 1 / 120), { cars: game.ai.map((one) => one.car), hold: false, lap: 1, laps: 99, pits: { on: !!pits, compulsory: false } });
        return kept = { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...(hasRoom ? leaveRoom(out, dt) : out), reverse: 0, shiftUp: false, shiftDown: false };
      };
      let hits0 = you.dmgHits || 0;
      const excused = [], cuts0 = you._cuts || 0, past = [], laps = [], spot = [], was = new Map();
      const trace = [];
      let hasRun = false, frame = 0, lapNo = game.lap.lap, passed = 0, passedBy = 0, end = null;
      // what the car last struck, by the game's own note of it
      const kinds = [];
      let kind = you._hitKind ?? null;
      Object.defineProperty(you, '_hitKind', { configurable: true, get: () => kind, set: (value) => { kind = value; if (value) kinds.push([frame, String(value.kind ?? value)]); } });
      // who changed the car's speed by more than 1.2 m/s at a stroke, or its hit count
      const jolts = [];
      if (withJolts) for (const key of ['vx', 'vy', 'dmgHits']) {
        let value = you[key];
        Object.defineProperty(you, key, { configurable: true, enumerable: true, get: () => value, set: (to) => {
          if (Math.abs(to - value) > (key === 'dmgHits' ? 0 : 1.2)) jolts.push([frame, key, +(+value).toFixed(2), +(+to).toFixed(2), new Error().stack.split('\n').slice(2, 7).map((row) => row.trim().replace(/https?:\/\/[^/]*/, '')).join(' < ')]);
          value = to;
        } });
      }
      // the tipping margin: the pull the body feels over the car's tip point, and how often it lifted
      const { tipPoint } = await import('/src/physics/tip.ts');
      const tip = { point: +(tipPoint(you) / 9.81).toFixed(2), most: 0, mostKerb: 0, lifts: 0, leanDeg: 0, over90: 0 };
      let wasUp = false;
      const hot = querySubtrack(sub, -98, -133).trackDist;
      for (; frame < 330 * 60 && !end; frame++) {
        const lapT = game.lap.lapTime;
        past.push([place(you), game.ai.map((one) => place(one.car))]);
        if (past.length > 61) past.shift();
        // (the last 7 s, twice a second: the lap's touches on the way out of the pits)
        if (frame % 30 === 0) { trace.push([+(frame / 60).toFixed(1), !!you.joining, place(you), game.ai.map((one) => ({ ...place(one.car), follow: !!one.driver?.state?.follow, thr: +(one.car.throttle ?? one.car.inp?.throttle ?? -1).toFixed(1) }))]); if (trace.length > 14) trace.shift(); }
        const [me, others] = past[past.length - 1];
        if (level.id === 'brands-snatch-indy' && frame % 6 === 0) others.forEach((it) => { const d = wrap(it.s - hot); if (Math.abs(d) < 100) spot.push([Math.round(d / 20) * 20, +it.v.toFixed(1), +it.off.toFixed(1)]); });
        others.forEach((it, at) => { const gap = wrap(it.s - me.s), old = was.get(at); if (old !== undefined && Math.abs(gap) < 40 && Math.abs(old) < 40) { if (old > 0 && gap <= 0) passed++; if (old < 0 && gap >= 0) passedBy++; } was.set(at, gap); });
        const v0 = [you.vx, you.vy], at0 = [you.x, you.y];
        window.__rt.step(1);
        const share = Math.abs(you._tipPull ?? 0) / tipPoint(you), isUp = you.roll?.phase === 'tipping';
        tip.most = Math.max(tip.most, +share.toFixed(3));
        if (share > 0.9) tip.over90 += 1 / 60;
        if ((you.wheelSurf || []).some((one) => (one?.id ?? one) === 'kerb')) tip.mostKerb = Math.max(tip.mostKerb, +share.toFixed(3));
        if (isUp && !wasUp) tip.lifts++;
        if (isUp) tip.leanDeg = Math.max(tip.leanDeg, +(Math.abs(you.roll.phi) * 180 / Math.PI).toFixed(1));
        wasUp = isUp;
        if (game.lap.lap !== lapNo) { lapNo = game.lap.lap; if (game.lap.lastTime) laps.push(+game.lap.lastTime.toFixed(2)); }
        const isRunning = eng.missionRunning();
        hasRun ||= isRunning;
        // (a hit the test let go: noted, and the lap goes on)
        // (the test judges a hit on the step after it: two frames on)
        const isHit = (you.dmgHits || 0) > hits0, rolledNow = !!you.roll;
        if (isHit && isRunning) window.__rt.step(2);
        const isLetGo = isHit && eng.missionRunning();
        if ((you.dmgHits || 0) > hits0) {
          hits0 = you.dmgHits;
          let near = null, best = 99;
          for (const { car } of game.ai) { const d = Math.hypot(car.x - you.x, car.y - you.y); if (d < best) { best = d; near = car; } }
          end = { how: rolledNow ? 'ROLLED OVER' : 'touch', lap: laps.length + 1, t: +lapT.toFixed(1), x: Math.round(you.x), y: Math.round(you.y), apart: +best.toFixed(1) };
          end.kinds = kinds.filter((one) => one[0] > frame - 12).slice(-4).map((one) => one[1]);
          end.at = at0.map((one) => +one.toFixed(1)); end.heading = +you.heading.toFixed(2);
          end.dv = +Math.hypot(you.vx - v0[0], you.vy - v0[1]).toFixed(1); end.off = +past[past.length - 1][0].off.toFixed(1);
          end.things = game.cones.list.filter((one) => Math.hypot(one.x - you.x, one.y - you.y) < 5).map((one) => [one.kind, +(one.x - you.x).toFixed(1), +(one.y - you.y).toFixed(1), one.down ?? 0, one.home ? [one.home.x, one.home.y] : one.x0 ?? null]);
          if (withJolts) end.jolts = jolts.filter((one) => one[0] >= frame - 3).slice(-6);
          if (best < 7) {
            const at = game.ai.findIndex((one) => one.car === near), old = past[Math.max(0, past.length - 31)], now = past[past.length - 1];
            const dx = near.x - you.x, dy = near.y - you.y, a = now[1][at], b = old[1][at], my = now[0], mine = old[0], toIt = Math.sign(a.off - my.off) || 1;
            if (end.lap === 1 && end.t < 20) end.trace = trace.map(([t, joins, mine2, all]) => { const it = all[at]; return [t, joins ? 'J' : '-', +wrap(it.s - mine2.s).toFixed(0), Math.round(mine2.v * 3.6), Math.round(it.v * 3.6), +mine2.off.toFixed(1), +it.off.toFixed(1), it.follow ? 'F' : '-'].join(' '); });
            Object.assign(end, { car: near.spec.id.split('#')[0], along: +(dx * Math.cos(you.heading) + dy * Math.sin(you.heading)).toFixed(1), side: +(-dx * Math.sin(you.heading) + dy * Math.cos(you.heading)).toFixed(1),
              kmh: Math.round(my.v * 3.6), its: Math.round(a.v * 3.6), mySlow: +((mine.v - my.v) / 0.5).toFixed(1), itsSlow: +((b.v - a.v) / 0.5).toFixed(1),
              // (metres each moved across the road toward the other in the last half second)
              iMoved: +((my.off - mine.off) * toIt).toFixed(2), itMoved: +(-(a.off - b.off) * toIt).toFixed(2), wasGap: +wrap(b.s - mine.s).toFixed(1), turn: Math.round(turnAhead(my.s, 45)) });
          } else if (!rolledNow) end.how = 'object';
          if (isLetGo) { excused.push(end); end = null; }
        } else if (hasRun && !isRunning) {
          const timed = laps[1];
          end = { how: timed && timed < target ? 'PASSED' : (you._cuts || 0) > cuts0 ? 'cut' : timed ? 'too slow' : 'other rule', lap: laps.length + (timed ? 0 : 1), t: +lapT.toFixed(1), x: Math.round(you.x), y: Math.round(you.y) };
          window.__rt.step(70);
          end.sheet = document.body.innerText.replace(/\s+/g, ' ').match(/(NOT PASSED YET|PASSED).{0,110}/)?.[0] ?? null;
        }
      }
      tip.over90 = +tip.over90.toFixed(1);
      return { tip, excused, end: end ?? { how: 'never ended', hasRun }, laps, passed, passedBy, held: +held.toFixed(1), simS: Math.round(frame / 60), field: game.ai.length, spot };
    }, [+who[1], /^s\dr/.test(who), /^s\dt/.test(who), seed, leg.targetS, !!process.env.JOLTS, +(/-c(\d\d)/.exec(who)?.[1] ?? 0) / 100, who.endsWith('-g'), /^s\dx/.test(who)]);
  } finally { await page.context().close(); }
}
let next = 0;
await Promise.all(Array.from({ length: +(process.env.CONC || 3) }, async () => {
  while (next < jobs.length && Date.now() - T0 < +(process.env.MAX_MIN || 22) * 60000) {
    const job = jobs[next++], began = Date.now();
    try {
      const { spot, ...row } = await runTry(job);
      rows.push({ ...row, spot, leg: job.leg, who: job.who });
      console.log('TRY', job.leg.levelId, job.who, job.seed, JSON.stringify({ ...row, took: Math.round((Date.now() - began) / 1000) }));
    } catch (err) { console.log('FAILED RUN', job.leg.levelId, job.who, job.seed, String(err).slice(0, 300)); }
  }
}));
const bins = new Map();
for (const [d, v, off] of rows.flatMap((row) => row.spot)) bins.set(d, [...(bins.get(d) ?? []), [v, off]]);
const at = (list, share) => [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * share)];
for (const d of [...bins.keys()].sort((a, b) => a - b)) {
  const v = bins.get(d).map((one) => one[0] * 3.6), off = bins.get(d).map((one) => one[1]);
  console.log('SPOT', d, 'm: km/h 10/50/90 %', [0.1, 0.5, 0.9].map((share) => at(v, share).toFixed(0)).join('/'), '| across the road m', [0.1, 0.5, 0.9].map((share) => at(off, share).toFixed(1)).join('/'), '|', v.length);
}
for (const leg of legs) for (const who of drivers.split(',')) {
  const mine = rows.filter((row) => row.leg === leg && row.who === who), ends = {};
  for (const row of mine) ends[row.end.how] = (ends[row.end.how] || 0) + 1;
  console.log('SUM', leg.levelId, who, 'tries', mine.length, JSON.stringify(ends), 'target', leg.targetS, 'timed', mine.map((row) => row.laps[1]).filter(Boolean).join(' '), 'out laps', mine.map((row) => row.laps[0]).filter(Boolean).join(' '));
}
console.log('page errors', errors.length, errors.slice(0, 3).join(' | '), 'in', Math.round((Date.now() - T0) / 1000), 's');
await browser.close(); server.stop(); process.exit(0);
