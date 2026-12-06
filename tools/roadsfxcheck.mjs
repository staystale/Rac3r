// roadsfxcheck.mjs - THE ROAD SOUNDS, MEASURED (rule 11): drives the real game on the test track
// and logs every road voice's level each 50 ms (window.__game.audio.roadLevels, audioroad.ts;
// the rain too), then prints the PEAK of each voice per case: hard
// cornering, a hard stop (a car without ABS: locked wheels), a handbrake drift, a spin, the same
// slide on gravel and on grass, a striped kerb, a table jump.
//   CHECK_PORT=8091 node tools/roadsfxcheck.mjs
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
import { placeCar } from './lib/roadplace.mjs';

const MODE = process.argv[2] || 'pc=1';
const MS = 50;
// each case: where (x, y, heading rad), the speed m/s, the keys held for how long (ms); the car
const CASES = [
  { name: 'corner (tarmac)', car: 'hatch-rwd', at: [-60, -95, 0], speed: 20, keys: ['w', 'd'], ms: 1300 },
  { name: 'locked stop (no ABS)', car: 'seven-420r', at: [-60, -95, 0], speed: 33, keys: ['s'], ms: 2500 },
  { name: 'handbrake drift', car: 'hatch-rwd', at: [-60, -95, 0], speed: 26, keys: ['w', 'd', ' '], ms: 1400 },
  { name: 'spin', car: 'hatch-rwd', at: [-60, -95, 0], speed: 34, keys: [' ', 'd'], ms: 2500 },
  { name: 'drift on GRAVEL', car: 'hatch-rwd', at: [8, 25, 0], speed: 24, keys: ['w', 'd', ' '], ms: 1400 },
  { name: 'drift on GRASS', car: 'hatch-rwd', at: 'grass', speed: 24, keys: ['w', 'd', ' '], ms: 1400 },
  { name: 'striped kerb', car: 'hatch-rwd', at: 'kerb', speed: 18, keys: ['w'], ms: 1500 },
  { name: 'roll 50 km/h', car: 'hatch-rwd', at: [-60, -95, 0], speed: 13.9, keys: ['w'], ms: 500 },
  { name: 'roll 100 km/h', car: 'hatch-rwd', at: [-60, -95, 0], speed: 27.8, keys: ['w'], ms: 500 },
  { name: 'roll 150 km/h', car: 'hatch-rwd', at: [-60, -95, 0], speed: 41.7, keys: ['w'], ms: 500 },
  { name: 'table jump', car: 'hatch-rwd', at: [0, -95, 0], speed: 28, keys: ['w'], ms: 3000 },
];

// the infield pads: snow at x 35..81, ice at x -81..-35 (y -30), three speeds, rolling and sliding
for (const [pad, x0] of [['SNOW', 37], ['ICE', -79]]) {
  for (const speed of [5, 12, 20]) {
    CASES.push({ name: `${pad} ${speed} m/s coast`, car: 'hatch-rwd', at: [x0, -30, 0], speed, keys: [], ms: 700 });
    CASES.push({ name: `${pad} ${speed} m/s slide`, car: 'hatch-rwd', at: [x0, -30, 0], speed, keys: ['w', 'd', ' '], ms: 700 });
  }
}

const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&noai=1&${MODE}`);
  await page.mouse.click(400, 200);
  let carNow = '';
  for (const test of CASES) {
    if (test.car !== carNow) {
      await page.evaluate(async (id) => { window.__game.launch('test-track', id, { ai: 0 });
        await new Promise((done) => setTimeout(done, 2500)); }, test.car);
      carNow = test.car;
    }
    const place = await placeCar(page, test.at, test.speed);
    await page.waitForTimeout(150);
    await page.evaluate(([step]) => {
      const game = window.__game;
      window.__samp = [];
      window.__sampler = setInterval(() => {
        const car = game.car, t = car.t || {}, road = game.audio.roadLevels;
        window.__samp.push({ sp: Math.hypot(car.vx, car.vy), id: car.surface ? (car.surface.under ?? car.surface.id) : '?',
          beta: Math.abs(Math.atan2(t.vLat || 0, Math.abs(t.vLong || 0) + 0.5)),
          yaw: Math.abs(car.yawRate), locked: !!(t.lockedF || t.lockedR), road: road && JSON.parse(JSON.stringify(road)) });
      }, step);
    }, [MS]);
    for (const key of test.keys) await page.keyboard.down(key);
    await page.waitForTimeout(test.ms);
    for (const key of test.keys) await page.keyboard.up(key);
    const samples = await page.evaluate(() => { clearInterval(window.__sampler); return window.__samp; });
    const peak = (fn) => Math.max(0, ...samples.map(fn));
    const roadOn = samples.some((sample) => sample.road);
    const last = samples[samples.length - 1];
    const ids = [...new Set(samples.map((sample) => sample.id))].join('/');
    const line = {
      case: test.name, start: place.id, ids, vMax: +peak((s) => s.sp).toFixed(1), betaMax: +peak((s) => s.beta).toFixed(2),
      yawMax: +peak((s) => s.yaw).toFixed(2), locked: samples.some((s) => s.locked),
    };
    // (the squeal while the car was NOT on a hard surface: must be 0)
    const hard = new Set(['lab', 'racetarmac', 'tarmac', 'wet', 'broken', 'concrete', 'kerb']);
    line.softSqueal = +peak((s) => s.road && !hard.has(s.id) ? s.road.level : 0).toFixed(2);
    if (roadOn) {
      Object.assign(line, {
        squeal: [0, 1, 2, 3].map((i) => +peak((s) => s.road ? s.road.squeal[i] : 0).toFixed(2)).join(' '),
        level: +peak((s) => s.road ? s.road.level : 0).toFixed(2),
        gravel: +peak((s) => s.road ? s.road.gravel : 0).toFixed(2), grass: +peak((s) => s.road ? s.road.grass : 0).toFixed(2),
        snow: +peak((s) => s.road ? s.road.snow : 0).toFixed(2), ice: +peak((s) => s.road ? s.road.ice : 0).toFixed(2),
        snowW: last.road.snowWeights.map((v) => +v.toFixed(2)).join(' '),
        roll: +peak((s) => s.road ? s.road.roll : 0).toFixed(2), rate: +(last.road.rate).toFixed(3),
        thumps: (last.road.thumps - (samples[0].road ? samples[0].road.thumps : 0)),
        kerbThumps: (last.road.kerbThumps - (samples[0].road ? samples[0].road.kerbThumps : 0)),
      });
    }
    const dist = samples.reduce((sum, s) => sum + s.sp * MS / 1000, 0);
    line.distM = +dist.toFixed(1);
    console.log(JSON.stringify(line));
  }
  // the rain: each weather's WEATHER.rain and the two loops' levels once it has built
  for (const mode of ['dry', 'rain', 'heavy']) {
    const rain = await page.evaluate(async (weatherMode) => {
      window.__game.launch('test-track', 'hatch-rwd', { ai: 0, weather: { mode: weatherMode, season: 2 } });
      await new Promise((done) => setTimeout(done, 9000));
      const { WEATHER } = await import('/src/world/weather.ts');
      const road = window.__game.audio.roadLevels;
      return { rain: +WEATHER.rain.toFixed(2), light: +road.rainLight.toFixed(2), heavy: +road.rainHeavy.toFixed(2) };
    }, mode);
    console.log(JSON.stringify({ weather: mode, ...rain }));
  }
  console.log(errs.length ? 'PAGE ERRORS ' + errs.join(' | ') : 'page errors: none');
} finally { await browser.close(); srv.stop(); }
