// _hissgame.mjs - ?hissmatch IN THE REAL GAME (scratch): a real puncture, blow-out and slow puncture on the player's car,
// the output of each liquid voice's gain node tapped (a ScriptProcessor on the node a tyreliquid buffer source feeds), the
// hiss window's rms measured. SW=off|on  CHECK_PORT=8179  OUT=prefix  node tools/scratch/_hissgame.mjs
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const sw = process.env.SW === 'on' ? '&hissmatch=1' : '', out = process.env.OUT || '';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await page.addInitScript(() => {
    const rec = window.__rec = { taps: [], on: false };
    const NAMES = { 0.6: 'blowout', 1.6: 'puncture', 0.5: 'slowpunct', 2.8: 'loop' };
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...rest) {
      const result = connect.call(this, dest, ...rest);
      if (rec.on && this instanceof AudioBufferSourceNode && this.buffer && dest instanceof GainNode && !dest.__tap) {
        const name = NAMES[this.buffer.duration.toFixed(1)];
        if (name) {
          dest.__tap = true;
          const ctx = dest.context, proc = ctx.createScriptProcessor(1024, 1, 1), tap = { buffer: this.buffer, name, rate: ctx.sampleRate, chunks: [], t0: ctx.currentTime };
          proc.onaudioprocess = (event) => tap.chunks.push([event.playbackTime, new Float32Array(event.inputBuffer.getChannelData(0))]);
          connect.call(dest, proc);
          connect.call(proc, ctx.destination);
          rec.taps.push(tap);
        }
      }
      return result;
    };
  });
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&level=thruston${sw}`);
  await page.mouse.click(400, 200);
  await page.evaluate(() => window.__game.launch('thruston', 'scanyah-r450', { ai: 0, laps: 3, traffic: 0 }));
  await page.waitForFunction(() => window.__game.audio.state === 'running', null, { timeout: 15000 });
  await page.waitForTimeout(3000);
  const res = await page.evaluate(async () => {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const { startLeak } = await import('/src/physics/tyrepressure.ts');
    const { liquidReady } = await import('/src/audioliquid.ts');
    const game = window.__game, car = game.car, rec = window.__rec;
    // the files load on first use: play a throwaway note first? no - wait for the bank
    startLeak(car, 3, true, Math.random, true); // a throwaway puncture loads the bank
    for (let i = 0; i < 100 && !liquidReady(); i++) await wait(100);
    await wait(3000);
    rec.on = true;
    for (let rep = 0; rep < 4; rep++) {
      for (const corner of [0, 1]) { car.tyreLeak[corner] = 0; car.tyreP[corner] = 1; }
      startLeak(car, 0, true, Math.random, true);   // puncture
      await wait(2300 + rep * 170);
      startLeak(car, 1, true, Math.random, false);  // blow-out
      await wait(1300 + rep * 110);
    }
    startLeak(car, 2, false, () => 0.5, false);   // slow puncture + its loop
    await wait(6000);
    rec.leak = { ...(await import('/src/audioliquid.ts')).LEAK_LEVELS };
    rec.on = false;
    // measure: rms of each tap's window (s from its start; null = the loop from 1 s in)
    const from = { puncture: 0.5, slowpunct: 0.38, blowout: 0.48, loop: 2.0 }, len = { puncture: 1.6, slowpunct: 0.5, blowout: 0.6 }, rows = [];
    for (const tap of rec.taps) {
      const rate = tap.rate, total = tap.chunks.length * 1024, all = new Float32Array(total);
      tap.chunks.forEach(([, data], k) => all.set(data, k * 1024)); // (the chunks are contiguous)
      // align: the lag at which tap best matches the buffer over the first 0.2 s (the tap's chunks start up to a block late)
      let at = 0;
      if (tap.name !== 'loop') {
        const raw = tap.buffer.getChannelData(0), span = Math.round(0.35 * rate), k = tap.buffer.sampleRate / rate, ref = new Float32Array(span);
        // (the buffer keeps the file's rate: read it at the context's)
        for (let i = 0; i < span; i++) { const p = i * k, a = Math.floor(p); ref[i] = raw[a] + (raw[a + 1] - raw[a]) * (p - a); }
        let best = -1;
        for (let lag = -1500; lag <= 4000; lag++) {
          let dot = 0;
          for (let i = 0; i < span; i++) {
            const j = i + lag;
            if (j >= 0 && j < all.length) dot += ref[i] * all[j];
          }
          if (Math.abs(dot) > best) { best = Math.abs(dot); at = lag; }
        }
      }
      const start = at + Math.round(from[tap.name] * rate), end = Math.min(all.length, tap.name === 'loop' ? start + Math.round(3 * rate) : at + Math.round(len[tap.name] * rate));
      let sum = 0, peak = 0;
      for (let i = start; i < end; i++) { sum += all[i] * all[i]; peak = Math.max(peak, Math.abs(all[i])); }
            let zeros = 0; for (let i = start; i < end; i++) if (all[i] === 0) zeros++;
      rows.push({ zeros, nchunks: tap.chunks.length, name: tap.name, dbfs: 10 * Math.log10(sum / Math.max(1, end - start)), samples: end - start, peak, startAt: at / rate });
    }
    rows.leak = rec.leak;
    return { rows, leak: rec.leak };
  });
  console.log(sw ? 'hissmatch ON' : 'hissmatch OFF');
  console.log('LEAK_LEVELS', JSON.stringify(res.leak));
  for (const name of ['puncture', 'blowout', 'slowpunct', 'loop']) {
    const v = res.rows.filter((r) => r.name === name).map((r) => r.dbfs);
    console.log(name.padEnd(10), 'n', v.length, 'mean', (v.reduce((a, b) => a + b, 0) / v.length).toFixed(2), 'min', Math.min(...v).toFixed(2), 'max', Math.max(...v).toFixed(2));
  }
  if (process.env.ALL) for (const r of res.rows) console.log(r.name.padEnd(10), r.dbfs.toFixed(2), 'dBFS', 'peak', r.peak.toFixed(4), 'n', r.samples, 'lag s', r.startAt.toFixed(4), 'zeros', r.zeros, 'chunks', r.nchunks);
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
