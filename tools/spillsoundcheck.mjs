// spillsoundcheck.mjs - THE TANKER'S SPILL SOUNDS IN THE GAME (?cargo&cargospill): in the real
// game with sound running, the Scanyah drives with a fuel tanker (the demo driver) and its tank is
// opened the way a hit or a roll opens it. Measures
//  - nudges that do not leak (a hit under the tank's threshold, a hit whose roll fails): no gush;
//  - start: ms between the leak opening (the tank's litres first falling: the first oil cell is laid
//    the same step) and the gush's source starting (both from the same frame);
//  - levels at the master (before the speakers, a tap on the last node), as dB against the engine
//    alone: the glug at full flow, a quarter tank, nearly empty; the gush on top of the glug; and
//    the tail after the tank empties (it must go quiet, not stop dead).
//   CHECK_PORT=8095 node tools/spillsoundcheck.mjs [level=knobhill]
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const level = process.argv[2] || 'knobhill';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await page.addInitScript(() => {
    const stats = window.__tap = { label: 'idle', sums: {}, peaks: {}, counts: {}, starts: [] };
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
  });
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&cargo=1&cargospill=1&level=${level}`);
  await page.mouse.click(400, 200);
  await page.evaluate((lv) => window.__game.launch(lv, 'scanyah-r450', { ai: 0, laps: 3, trailer: 'tanker-fuel' }), level);
  await page.waitForFunction(() => window.__game.audio.state === 'running', null, { timeout: 15000 });
  await page.evaluate(async () => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
  });
  await page.waitForTimeout(12000);
  const data = await page.evaluate(async () => {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const liquid = await import('/src/audioliquid.ts');
    const spill = await import('/src/world/tankspill.ts');
    const stats = window.__tap, game = window.__game, trailer = game.car.trailer;
    const full = trailer.litres;
    const isGush = (entry) => !entry.loop && entry.seconds > 3.9 && entry.seconds < 4.1;
    const gushes = () => stats.starts.filter(isGush).length;
    stats.label = 'engine';
    await wait(3000);
    const result = { full, hasTrailer: !!trailer };
    // nudges: under the threshold, and a hit over it whose roll fails
    const g0 = gushes(), log0 = liquid.LIQUID_LOG.filter((e) => e.kind === 'tankgush').length;
    spill.tankerHit(trailer, 0.1, () => 0);
    spill.tankerHit(trailer, 0.4, () => 0.999);
    await wait(1200);
    result.nudge = { gushes: gushes() - g0, logged: liquid.LIQUID_LOG.filter((e) => e.kind === 'tankgush').length - log0,
      leaking: !!trailer.leakLps };
    // the split: a roll's rate. Watch the litres each frame for the visual's first frame.
    let visualAt = null;
    const watch = () => { if (visualAt === null && trailer.litres < full) visualAt = performance.now(); requestAnimationFrame(watch); };
    requestAnimationFrame(watch);
    stats.label = 'gush';
    const openAt = performance.now();
    spill.tankerRoll(trailer);
    await wait(600);
    result.visualMs = visualAt === null ? null : Math.round(visualAt - openAt);
    const gushStart = stats.starts.filter(isGush).slice(-1)[0];
    result.gushMs = gushStart ? Math.round(gushStart.at - openAt) : null;
    result.gushes = gushes() - g0;
    const glugStart = stats.starts.filter((entry) => entry.loop && entry.seconds > 3.5 && entry.seconds < 3.7).slice(-1)[0];
    result.glugMs = glugStart ? Math.round(glugStart.at - openAt) : null;
    stats.label = 'gush2';
    await wait(3500);
    stats.label = 'glug-full';
    trailer.litres = full * 0.95;
    await wait(3000);
    stats.label = 'glug-quarter';
    trailer.litres = full * 0.25;
    await wait(3000);
    stats.label = 'glug-low';
    trailer.litres = full * 0.03;
    await wait(1500);
    stats.label = 'empty0';
    trailer.litres = 0;
    trailer.leakLps = 0;
    for (let i = 1; i <= 5; i++) { await wait(600); stats.label = 'empty' + i; }
    await wait(600);
    result.latency = { base: game.audio.ctx.baseLatency, output: game.audio.ctx.outputLatency };
    return result;
  });
  const stats = await page.evaluate(() => window.__tap);
  const power = (label) => (stats.sums[label] || 0) / Math.max(1, stats.counts[label] || 1);
  const dbp = (value) => (10 * Math.log10(value + 1e-12)).toFixed(1);
  const eng = power('engine');
  const over = (label) => dbp(Math.max(0, power(label) - eng));
  console.log(`tanker ${data.full} L; nudges (hit under threshold, failed roll): gushes ${data.nudge.gushes}, queued ${data.nudge.logged}, leaking ${data.nudge.leaking}`);
  console.log(`split: leak opened -> visual (litres first fall) +${data.visualMs} ms; gush source +${data.gushMs} ms; glug loop +${data.glugMs} ms; gushes played ${data.gushes}`);
  console.log(`  output latency ${(1000 * (data.latency.base + (data.latency.output || 0))).toFixed(0)} ms`);
  console.log(`engine alone (master RMS) ${dbp(eng)} dBFS; the rest as dB RMS of power ABOVE the engine (dBFS), peak:`);
  for (const label of ['gush', 'gush2', 'glug-full', 'glug-quarter', 'glug-low', 'empty0', 'empty1', 'empty2', 'empty3', 'empty4', 'empty5']) {
    console.log(`  ${label.padEnd(13)} ${over(label)} dBFS (${(10 * Math.log10(Math.max(1e-12, power(label)) / eng)).toFixed(1)} dB vs engine total), peak ${(20 * Math.log10((stats.peaks[label] || 0) + 1e-9)).toFixed(1)}`);
  }
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
