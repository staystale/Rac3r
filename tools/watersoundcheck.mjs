// watersoundcheck.mjs - THE WATER SOUNDS IN THE GAME (?watersplash): in the real game with sound
// running, the player's wheels are made to stand in a puddle (marks.wheelsOf wrapped) while the demo
// driver runs. Measures
//  - start: ms between the first droplet puff of a wheel and its puddle splash starting (both the
//    same frame: the sound call and the puffs come from one function);
//  - the puddle splash's count per entry (one per wheel), and that nothing sounds on dry ground;
//  - levels at the master (before the speakers): RMS and peak dBFS of the engine alone, the puddle
//    crossing and a slow crawl (the crawl loop's source starts and its fade), from a tap on the
//    last node before the destination.
//   CHECK_PORT=8095 node tools/watersoundcheck.mjs [level=knobhill]
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const level = process.argv[2] || 'knobhill';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await page.addInitScript(() => {
    // a tap on whatever is connected to the speakers: the level of what is heard
    const stats = window.__tap = { label: 'idle', sums: {}, peaks: {}, counts: {}, loops: [], starts: [] };
    const connect = AudioNode.prototype.connect;
    let tapped = false;
    AudioNode.prototype.connect = function (dest, ...rest) {
      const result = connect.call(this, dest, ...rest);
      if (!tapped && dest instanceof AudioDestinationNode) {
        tapped = true;
        const ctx = this.context, proc = ctx.createScriptProcessor(2048, 1, 1);
        proc.onaudioprocess = (event) => {
          const data = event.inputBuffer.getChannelData(0), key = stats.label;
          let sum = 0, peak = 0;
          for (let i = 0; i < data.length; i++) { sum += data[i] * data[i]; peak = Math.max(peak, Math.abs(data[i])); }
          stats.sums[key] = (stats.sums[key] || 0) + sum;
          stats.counts[key] = (stats.counts[key] || 0) + data.length;
          stats.peaks[key] = Math.max(stats.peaks[key] || 0, peak);
        };
        connect.call(this, proc);
        connect.call(proc, ctx.destination);
      }
      return result;
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      stats.starts.push({ at: performance.now(), loop: this.loop, seconds: this.buffer ? this.buffer.duration : 0 });
      return start.apply(this, args);
    };
    // the droplets (watersplash.ts): a puff of 0.5 s life and 0.04 grow
    window.__puffAt = [];
    const push = Array.prototype.push;
    Array.prototype.push = function (...items) {
      const item = items[0];
      if (item && typeof item === 'object' && item.grow === 0.04 && 'r0' in item && window.__puffAt.length < 40000) window.__puffAt.push(performance.now());
      return push.apply(this, items);
    };
  });
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&watersplash=1&level=${level}`);
  await page.mouse.click(400, 200);
  await page.evaluate((lv) => window.__game.launch(lv, 'hatch-rwd', { ai: 3, laps: 3 }), level);
  await page.waitForFunction(() => window.__game.audio.state === 'running', null, { timeout: 15000 });
  await page.evaluate(async () => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
    window.__wet = false;
    const wheelsOf = game.marks.wheelsOf.bind(game.marks);
    game.marks.wheelsOf = (car) => {
      const wheels = wheelsOf(car);
      if (window.__wet && car === game.car) for (const wheel of wheels) { wheel.liquid = 'puddle'; wheel.under = 'tarmac'; }
      return wheels;
    };
  });
  await page.waitForTimeout(9000);   // the car up to speed
  const data = await page.evaluate(async () => {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const sfx = await import('/src/audiosfx.ts');
    const stats = window.__tap, game = window.__game;
    const speed = () => Math.hypot(game.car.vx, game.car.vy);
    stats.label = 'engine';
    await wait(3000);
    const engineSpeed = speed();
    // the crossing: the wheels in a puddle for 1.5 s at this speed
    sfx.SFX_LOG.length = 0;
    window.__puffAt.length = 0;
    stats.label = 'puddle';
    window.__wet = true;
    const wetAt = performance.now();
    await wait(1500);
    window.__wet = false;
    const puddles = sfx.SFX_LOG.filter((entry) => entry.event === 'puddle');
    const firstPuff = window.__puffAt[0];
    stats.label = 'after';
    await wait(1500);
    // dry again: nothing should sound
    const before = sfx.SFX_LOG.length;
    await wait(1500);
    const dryEvents = sfx.SFX_LOG.length - before;
    // the ford (?watersplash, owner 12-08: B4): the wheels in water for 4 s at speed, then out. The entry
    // splashes, the run's lower splashes and the exit splash by time against the first and last puff
    sfx.SFX_LOG.length = 0;
    window.__puffAt.length = 0;
    stats.label = 'ford-in';
    window.__wet = true;
    const fordAt = performance.now();
    await wait(1500);
    stats.label = 'ford-mid';
    await wait(2500);
    window.__wet = false;
    const outAt = performance.now();
    stats.label = 'ford-out';
    const fordSfx = sfx.SFX_LOG.filter((entry) => /puddle|fordrun|fordexit/.test(entry.event))
      .map((entry) => [entry.event, Math.round(entry.at - fordAt)]);
    await wait(1500);
    const afterOut = sfx.SFX_LOG.filter((entry) => entry.event === 'fordexit').map((entry) => Math.round(entry.at - outAt));
    const puffs = window.__puffAt.map((at) => Math.round(at - fordAt));
    const fordBed = stats.starts.filter((entry) => entry.loop && entry.seconds > 4.9 && entry.seconds < 5.1).length;
    stats.label = 'after-ford';
    await wait(1500);
    const fordResult = { fordSfx, exitAfterLeaving: afterOut, firstPuff: puffs[0], lastPuff: puffs[puffs.length - 1], leftAt: Math.round(outAt - fordAt), fordBed };
    // the crawl: the same wheels in water with the car at a walking pace (the real function, a
    // frame at a time, at 3 m/s)
    const water = await import('/src/render/watersound.ts');
    stats.label = 'crawl';
    const car = { x: 0, y: 0, vx: 3, vy: 0, heading: 0 };
    const wheels = [0, 1, 2, 3].map((i) => ({ x: i, y: i, front: i < 2, liquid: 'puddle', under: 'tarmac' }));
    const ctx = { cam: { x: 0, y: 0 }, state: { aiThrowing: false } };
    // (the crawl file is 5.0 s: the other loops are the engine's and the road's)
    const isCrawl = (entry) => entry.loop && entry.seconds > 4.9 && entry.seconds < 5.1;
    const loopsBefore = stats.starts.filter(isCrawl).length;
    for (let i = 0; i < 240; i++) {
      water.emitWaterAndSound(() => null, ctx, car, wheels, 1 / 60);
      await wait(16);
    }
    const loopsStarted = stats.starts.filter(isCrawl).length - loopsBefore;
    stats.label = 'crawl-off';
    for (let i = 0; i < 400; i++) {
      water.emitWaterAndSound(() => null, ctx, car, [], 1 / 60);
      await wait(16);
    }
    return { fordResult, engineSpeed, wetAt, puddles: puddles.map((entry) => Math.round(entry.at - wetAt)),
      firstPuff: firstPuff === undefined ? null : Math.round(firstPuff - wetAt), dryEvents, loopsStarted,
      latency: { base: game.audio.ctx.baseLatency, output: game.audio.ctx.outputLatency } };
  });
  const stats = await page.evaluate(() => window.__tap);
  const db = (label) => {
    const rmsValue = Math.sqrt((stats.sums[label] || 0) / Math.max(1, stats.counts[label] || 1));
    return `RMS ${(20 * Math.log10(rmsValue + 1e-9)).toFixed(1)} dBFS, peak ${(20 * Math.log10((stats.peaks[label] || 0) + 1e-9)).toFixed(1)} dBFS`;
  };
  console.log(`car speed ${data.engineSpeed.toFixed(1)} m/s; wheels wet from t=0 ms:`);
  console.log(`  first droplet puff at +${data.firstPuff} ms; puddle splashes started at +${data.puddles.join(', +')} ms (${data.puddles.length} of 4 wheels)`);
  console.log(`  sound against the visual: ${data.puddles.length ? data.puddles[0] - data.firstPuff : 'none'} ms (output latency ${(1000 * (data.latency.base + (data.latency.output || 0))).toFixed(0)} ms on top)`);
  console.log(`  sfx asked on dry ground: ${data.dryEvents}; crawl loop sources started: ${data.loopsStarted}`);
  console.log('ford:', JSON.stringify(data.fordResult));
  for (const label of ['engine', 'puddle', 'ford-in', 'ford-mid', 'ford-out', 'after-ford', 'crawl', 'crawl-off']) console.log(`  ${label.padEnd(10)} ${db(label)}`);
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
