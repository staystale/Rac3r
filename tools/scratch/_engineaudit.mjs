// _engineaudit.mjs - THE OWN ENGINE IN THE REAL GAME (scratch, ?soundlevels job): the real mix (engine + road + squeal, the duck, the
// master) tapped while a car sits at idle, then is driven by the auto driver round Thruston. Every 0.4 s: speed, throttle used, rpm,
// and the K-weighted loudness of the master over that window, dB against the i4 at cruise (-18.4 dBFS, tools/soundlevels.mjs). The
// windows are grouped: idle (stopped), cruise (throttle 0.1-0.5 above 15 m/s), full (throttle over 0.95 above 10 m/s).
//   CARS=hatch-rwd,muscle-rwd,lambo-awd  SECS=60  CHECK_PORT=8188  node tools/scratch/_engineaudit.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { biquad } from '../lib/dsp.mjs';

const CARS = (process.env.CARS || 'hatch-rwd,muscle-rwd,lambo-awd').split(','), SECS = Number(process.env.SECS || 60);
const REF_DBFS = -18.4, WINDOW_S = 0.4;
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const errs = [];
  const INIT = () => {
    const rec = window.__rec = { chunks: [], rate: 0, n: 0, on: false };
    const connect = AudioNode.prototype.connect;
    let tapped = false;
    AudioNode.prototype.connect = function (dest, ...rest) {
      const result = connect.call(this, dest, ...rest);
      if (!tapped && dest instanceof AudioDestinationNode) {
        tapped = true;
        const ctx = this.context, proc = ctx.createScriptProcessor(1024, 1, 1);
        rec.rate = ctx.sampleRate;
        proc.onaudioprocess = (event) => {
          if (!rec.on) return;
          const data = new Float32Array(event.inputBuffer.getChannelData(0));
          rec.chunks.push(data);
          rec.n += data.length;
        };
        connect.call(this, proc);
        connect.call(proc, ctx.destination);
      }
      return result;
    };
  };
  const groups = {};
  for (const carId of CARS) {
    // (a fresh page for each car: a second launch in one page left the first run's driver behind)
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
    page.on('pageerror', (err) => errs.push(err.message));
    await page.addInitScript(INIT);
    await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&level=thruston`);
    await page.mouse.click(400, 200);
    await page.evaluate((id) => window.__game.launch('thruston', id, { ai: 0, laps: 5, traffic: 0 }), carId);
    await page.waitForFunction(() => window.__game.audio.state === 'running', null, { timeout: 15000 });
    await page.waitForTimeout(7000);
    const run = await page.evaluate(async (secs) => {
      const wait = (ms) => new Promise((done) => setTimeout(done, ms));
      const game = window.__game, rec = window.__rec, car = game.car, trace = [];
      const auto = await import('/src/ai/autodrive.ts'), driver = auto.createAutoDriver(game.level.subtrack);
      let drive = false;
      game.input.update = () => (drive ? { ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false }
        : { steer: 0, throttle: 0, brake: 0, handbrake: false, reverse: 0, shiftUp: false, shiftDown: false });
      rec.chunks.length = 0; rec.n = 0; rec.on = true;
      const t0 = performance.now();
      while ((performance.now() - t0) / 1000 < secs) {
        drive = (performance.now() - t0) / 1000 > 4;
        await wait(100);
        trace.push({ n: rec.n, v: Math.hypot(car.vx, car.vy), th: car.throttleUsed ?? 0, rpm: car.rpm, gear: car.gear });
      }
      rec.on = false;
      const all = new Float32Array(rec.n); let o = 0;
      for (const c of rec.chunks) { all.set(c, o); o += c.length; }
      const u8 = new Uint8Array(all.buffer); let bin = '';
      for (let i = 0; i < u8.length; i += 8192) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
      return { rate: rec.rate, trace, b64: btoa(bin), id: game.car.spec.id };
    }, SECS);
    const rate = run.rate, buf = Buffer.from(run.b64, 'base64'), sig = new Float64Array(buf.length / 4);
    for (let i = 0; i < sig.length; i++) sig[i] = buf.readFloatLE(i * 4);
    const coefs = (kind, freq, qual, gainDb = 0) => {
      const omega = 2 * Math.PI * freq / rate, cosw = Math.cos(omega), alpha = Math.sin(omega) / (2 * qual);
      if (kind === 'hp') { const a0 = 1 + alpha; return [(1 + cosw) / 2 / a0, -(1 + cosw) / a0, (1 + cosw) / 2 / a0, -2 * cosw / a0, (1 - alpha) / a0]; }
      const amp = 10 ** (gainDb / 40), root = 2 * Math.sqrt(amp) * alpha, a0 = (amp + 1) - (amp - 1) * cosw + root;
      return [amp * ((amp + 1) + (amp - 1) * cosw + root) / a0, -2 * amp * ((amp - 1) + (amp + 1) * cosw) / a0,
        amp * ((amp + 1) + (amp - 1) * cosw - root) / a0, 2 * ((amp - 1) - (amp + 1) * cosw) / a0, ((amp + 1) - (amp - 1) * cosw - root) / a0];
    };
    const weighted = biquad(biquad(sig, coefs('hp', 38, 0.5)), coefs('highshelf', 1500, 0.707, 4));
    const win = Math.round(rate * WINDOW_S), rows = { idle: [], cruise: [], full: [] };
    for (let at = 0; at + win <= weighted.length; at += win) {
      let sum = 0; for (let i = at; i < at + win; i++) sum += weighted[i] ** 2;
      const db = 10 * Math.log10(Math.max(1e-12, sum / win)) - REF_DBFS;
      const near = run.trace.reduce((best, row) => (Math.abs(row.n - (at + win)) < Math.abs(best.n - (at + win)) ? row : best));
      if (near.v < 0.5) rows.idle.push(db);
      else if (near.th >= 0.95 && near.v > 10) rows.full.push(db);
      else if (near.th >= 0.1 && near.th <= 0.5 && near.v > 15) rows.cruise.push(db);
    }
    const mean = (list) => (list.length ? 10 * Math.log10(list.reduce((sum, val) => sum + 10 ** (val / 10), 0) / list.length) : null);
    await page.close();
    groups[carId] = Object.fromEntries(Object.entries(rows).map(([name, list]) => [name, list.length ? `${mean(list).toFixed(1)} dB (${list.length} windows, max ${Math.max(...list).toFixed(1)})` : 'none']));
  }
  console.log(JSON.stringify(groups, null, 1));
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
