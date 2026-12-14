// _enginedeath-proof.mjs - ?enginedeath IN THE REAL GAME (fake time, the game's own hit path):
//  1. YOUR car hit head-on (the speed change a 100 km/h wall gives): the engine dies, three stills
//     (the pop, grey smoke, black smoke) and the numbers (rule, power, seize clock, sound asked);
//     then RESET: the engine runs again.
//  2. AN AI RACER hit the same way: it waits (the hurt wait), is put back, and drives on.
//  3. THE OIL LIGHT (?oillight): a car with an oil leak, a still of the speedo.
// PART=shots (default): 1 and 3, drawn, with stills; PART=sim: 1's RESET and 2, with &skip=world,
// ground,car (nothing drawn: fast).
// [CHECK_PORT=8192] OUT=<folder> [PART=sim] node tools/scratch/_enginedeath-proof.mjs <width> <height> [query]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS, launchLevel, installDriver } from '../lib/determinism.mjs';

const [widthArg = '844', heightArg = '390', query = '&enginedeath=1&oillight=1&dev=1'] =
  process.argv.slice(2);
const SIM = process.env.PART === 'sim';
const WIDTH = +widthArg, HEIGHT = +heightArg, OUT = process.env.OUT || 'tools/scratch/out/enginedeath';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.addInitScript(installDeterminism);
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=thruston${query}${SIM ? '&skip=world,ground,car' : ''}`);
await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(() => { window.__rt.seed(5); dispatchEvent(new KeyboardEvent('keydown',
  { key: 'x' })); window.__rt.step(10); });
await page.evaluate(launchLevel, ['thruston', { ai: 3, weather: { mode: 'dry', season: 2 } }]);
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(installDriver);
await page.evaluate(() => window.__rt.step(600));
const tag = `${WIDTH}x${HEIGHT}`;
const shot = async (name) => {
  if (SIM) return;
  await page.screenshot({ path: `${OUT}/${name}-${tag}.png` });
};
const state = (who) => page.evaluate((index) => {
  const game = window.__game, car = index < 0 ? game.car : game.ai[index].car;
  return { dead: !!car.engDead, rule: car.engDeathRule, seized: !!car.engSeized,
    power: +car.engPowerK.toFixed(2), seizeT: +car.seizeT.toFixed(1), x: +car.x.toFixed(0),
    y: +car.y.toFixed(0), speed: +Math.hypot(car.vx, car.vy).toFixed(1), rpm: Math.round(car.rpm),
    dmg: car.dmg.map((value) => +value.toFixed(2)).join('/'), wreck: car.wreck.power.toFixed(2) };
}, who);
/** Page side: a head-on at this speed change: the car stops, as a wall stops it. */
const crash = (index) => page.evaluate(async ([who, speedMps]) => {
  const damage = await import('/src/damage.ts');
  const game = window.__game, car = who < 0 ? game.car : game.ai[who].car;
  const vx0 = Math.cos(car.heading) * speedMps, vy0 = Math.sin(car.heading) * speedMps;
  car.vx = 0;
  car.vy = 0;
  return damage.hit(car, vx0, vy0);
}, [index, 28]);

console.log(`== ${tag} ${query}`);
console.log('before', JSON.stringify(await state(-1)));
console.log('hit amt', await crash(-1));
// the player's driver keeps its throttle down; the car is held where the wall stopped it
await page.evaluate(() => {
  window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0,
    reverse: 0, shiftUp: false, shiftDown: false });
});
await page.evaluate(() => window.__rt.step(9));
console.log('pop   +0.15 s', JSON.stringify(await state(-1)));
await shot('1-pop');
await page.evaluate(() => window.__rt.step(80));
console.log('grey  +1.5 s ', JSON.stringify(await state(-1)));
await shot('2-grey');
await page.evaluate(() => window.__rt.step(300));
console.log('black +6.5 s ', JSON.stringify(await state(-1)));
await shot('3-black');
const asked = await page.evaluate(async () => {
  const audio = await import('/src/audiosfx.ts');
  return audio.takeReportSfx().filter((entry) => entry.event === 'engine-death').length;
});
console.log('engine-death sfx asked (player + AI):', asked);
if (SIM) {
  await page.evaluate(() => window.__rt.step(1200));
  console.log('+26 s still dead', JSON.stringify(await state(-1)));
  await page.evaluate(() => window.__game.reset());
  await page.evaluate(() => window.__rt.step(30));
  console.log('after RESET  ', JSON.stringify(await state(-1)));
}

if (SIM) {
  // the AI racer: hit, wait, put back, drives on
  const ai0 = await state(0);
  console.log('AI before', JSON.stringify(ai0));
  await crash(0);
  let resetAt = -1;
  for (let tick = 0; tick < 40 && resetAt < 0; tick++) {
    await page.evaluate(() => window.__rt.step(15));
    const now = await state(0);
    if (tick === 0) console.log('AI +0.25 s', JSON.stringify(now));
    if (!now.dead && resetAt < 0 && tick > 0) resetAt = (tick + 1) * 0.25;
  }
  const reset = await state(0);
  console.log(`AI put back after about ${resetAt} s`, JSON.stringify(reset));
  await page.evaluate(() => window.__rt.step(60 * 20));
  const drove = await state(0);
  const moved = Math.hypot(drove.x - reset.x, drove.y - reset.y).toFixed(0);
  console.log(`AI 20 s later: ${moved} m from its put-back spot`, JSON.stringify(drove));
}

// the oil light: a leak, no hit
if (!SIM) {
  await page.evaluate(() => {
    window.__game.reset();
    window.__rt.step(30);
    const car = window.__game.car;
    car.oilLeak = 1 / 60;
    car.engOil = 0.9;
    window.__rt.step(30);
  });
  await shot('4-oillight-leak');
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await ctx.close();
await browser.close();
server.stop();
