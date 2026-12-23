// _drunkshots.mjs - ?hwtraffic DRUNK DRIVERS on the real game (844x390): a Test highway run with the
// DRUNK DRIVERS style, one car made each level in turn and followed. Pictures: a very drunk car
// over a lane line, an asleep car mid-drift, the jerk back, and an asleep car hitting something.
// node tools/scratch/_drunkshots.mjs [PRESET]  -> tools/scratch/drunk-shots/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./drunk-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const PRESET = process.argv[2] || 'dual';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const context = await browser.newContext({ viewport: { width: 844, height: 390 },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&hwtraffic=1&hw=${PRESET}`);
await page.waitForFunction('window.__game', null, { timeout: 240000 });
await page.touchscreen.tap(400, 200);
await page.waitForTimeout(1500);
await page.evaluate(async () => {
  const game = window.__game, road = await import('/src/highway.ts');
  game.launch('highway', 'hatch-fwd', { ai: 0, laps: 0, trafficStyle: 'Ddrift', traffic: 1 });
  // the player is placed 12 m behind the car being watched, in its lane, at its speed (so the
  // camera has the car in view and the player is no part of the picture's story), hands off
  // (the pictures want the longest drift, 5 s: it is the one that goes furthest)
  setInterval(() => {
    const quirk = window.__pick && window.__pick.quirk;
    if (quirk && quirk.level === 'asleep' && quirk.sleep.phase === 'drift'
      && quirk.sleep.since !== quirk.forced) {
      quirk.forced = quirk.sleep.since;
      quirk.sleep.until = quirk.sleep.since + 5;
    }
  }, 30);
  game.input.update = () => {
    const slot = window.__pick, me = game.car;
    if (slot && me) {
      const pose = road.roadPose(game.level, slot.s - 12, slot.laneOff);
      const speed = slot.vAl;
      Object.assign(me, { x: pose.x, y: pose.y, heading: pose.h, vx: Math.cos(pose.h) * speed,
        vy: Math.sin(pose.h) * speed });
    }
    return { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, shiftUp: false,
      shiftDown: false };
  };
});
await page.waitForTimeout(8000);

/** Makes the chosen car (ahead of the player, on its way, moving) drunk at a level; returns ok. */
const make = async (level, sideMost) => {
  for (let tries = 0; tries < 30; tries++) {
    const made = await tryMake(level, sideMost);
    if (made) return made;
    await page.waitForTimeout(1000);
  }
  console.log('no car to make: ' + JSON.stringify(await page.evaluate(() => ({
    level: window.__game.level && window.__game.level.id,
    live: window.__game.traffic.list.length, first: window.__game.traffic.list.slice(0, 2).map(
      (slot) => ({ s: slot.s, off: slot.off, phys: slot.phys, dir: slot.dir, lane: slot.lane,
        parked: slot.parked })), me: window.__game.car && window.__game.car.x }))));
  return null;
};
const tryMake = (level, sideMost) => page.evaluate(async ([want, edge]) => {
  const quirk = await import('/src/ai/trafficQuirk.ts');
  const game = window.__game, me = game.car, list = game.traffic.list;
  const frame = (await import('/src/highway.ts')).roadFrame;
  const here = frame(game.level, me.x, me.y, null);
  const near = list.filter((slot) => !slot.parked && (slot.dir ?? 1) > 0 && slot.laneT === slot.lane
    && !slot.rig && !slot.wreck && slot.s - here.s > 8 && slot.s - here.s < 60);
  if (!near.length) return null;
  const pick = edge ? near.sort((first, second) => second.laneOff - first.laneOff)[0] : near[0];
  const mix = want === 'asleep' ? [0, 0, 1] : want === 'very' ? [0, 1, 0] : [1, 0, 0];
  pick.quirk = quirk.newQuirk(Math.random, 'drift', mix);
  window.__pick = pick;
  return { lane: pick.lane, laneOff: pick.laneOff, v: pick.vAl };
}, [level, sideMost]);

/** The picked car's state now. */
const look = () => page.evaluate(() => {
  const slot = window.__pick;
  if (!slot || !slot.quirk) return null;
  const quirkState = slot.quirk;
  return { dev: slot.off - slot.laneOff, level: quirkState.level, phase: quirkState.sleep.phase,
    sleepDev: quirkState.sleep.dev, hits: slot.car.dmgHits || 0, wreck: !!slot.wreck,
    lanes: slot.lane + '>' + slot.laneT };
});

/** Polls until a test on the state holds (or the time is out), then takes the picture. */
async function shoot(name, test, ms) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    const state = await look();
    if (state && test(state)) {
      await page.screenshot({ path: `${OUT}${name}.png` });
      console.log(`${name}: ${JSON.stringify(state)}`);
      return true;
    }
    await page.waitForTimeout(40);
  }
  console.log(`${name}: NOT SEEN, last ${JSON.stringify(await look())}`);
  return false;
}

console.log('very', JSON.stringify(await make('very', false)));
await shoot('very-over-the-line', (state) => Math.abs(state.dev) > 1.3 && state.lanes[0] === state.lanes[2], 25000);
console.log('asleep', JSON.stringify(await make('asleep', false)));
await page.evaluate(() => {
  const quirk = window.__pick && window.__pick.quirk;
  if (quirk) quirk.sleep.until = quirk.clock + 1;
});
for (let second = 0; second < 4; second++) {
  await page.waitForTimeout(1000);
  console.log('asleep at', second, JSON.stringify(await look()));
}
await shoot('asleep-mid-drift', (state) => state.phase === 'drift' && Math.abs(state.sleepDev) > 1.4, 15000);
await shoot('asleep-jerk-back', (state) => state.phase === 'jerk', 8000);
// the crash: a staged one, as it is rare on its own (about 1 drift in 100) - a car is put alongside
// the sleeper (same speed, the next lane over) and the sleeper drifts toward it
let crashed = false;
for (let attempt = 0; attempt < 6 && !crashed; attempt++) {
  const made = await make('asleep', false);
  console.log('crash try', attempt, JSON.stringify(made));
  if (!made) { await page.waitForTimeout(3000); continue; }
  const staged = await page.evaluate(async () => {
    const game = window.__game, sleeper = window.__pick, level = game.level;
    const road = await import('/src/highway.ts');
    const other = game.traffic.list.find((slot) => slot !== sleeper && !slot.parked && !slot.rig
      && (slot.dir ?? 1) > 0);
    if (!other) return null;
    // (put in the next lane over, but nearer than a lane width, 2.7 m: the traffic's own spacing)
    const side = sleeper.lane > 0 ? -1 : 1;
    other.lane = other.laneT = sleeper.lane + side;
    other.laneOff = sleeper.laneOff + side * 2.7;
    const pose = road.roadPose(level, sleeper.s - 0.5, other.laneOff);
    const speed = Math.hypot(sleeper.car.vx, sleeper.car.vy);
    Object.assign(other.car, { x: pose.x, y: pose.y, heading: pose.h, vx: Math.cos(pose.h) * speed,
      vy: Math.sin(pose.h) * speed });
    other.vAl = sleeper.vAl;
    other.vWant = sleeper.vWant;
    const quirk = sleeper.quirk;
    quirk.sleep.until = quirk.clock + 0.3;   // the drift starts now, toward the other car
    quirk.sleep.dir = other.laneOff > sleeper.laneOff ? 1 : -1;
    window.__other = other;
    return { sleeper: sleeper.lane, other: other.lane };
  });
  console.log('staged', JSON.stringify(staged));
  if (staged) crashed = await shoot('asleep-crash', (state) => state.hits > 0 || state.wreck, 9000);
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'no page errors');
await browser.close();
server.close?.();
process.exit(0);
