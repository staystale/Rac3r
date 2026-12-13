// _leakclick.mjs - ?leakclick REPRODUCTION (scratch): the player's Scanyah with a fuel tanker, in the real game with
// sound running, the cab and the tanker rolled over (real time); every sound source started is logged (time, loop,
// length, call site) and the master output is recorded to a wav.
//   LEVEL=thruston|highway SW=off|on CHECK_PORT=8175 SECS=70 OUT=file.wav node tools/scratch/_leakclick.mjs
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const level = process.env.LEVEL || 'thruston', sw = process.env.SW === 'on' ? '&leakclick=1' : '';
const secs = Number(process.env.SECS || 70), out = process.env.OUT || 'leakclick.wav';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await page.addInitScript(() => {
    const rec = window.__rec = { chunks: [], rate: 0, starts: [], on: false, t0: 0 };
    const connect = AudioNode.prototype.connect;
    let tapped = false;
    AudioNode.prototype.connect = function (dest, ...rest) {
      const result = connect.call(this, dest, ...rest);
      if (!tapped && dest instanceof AudioDestinationNode) {
        tapped = true;
        const ctx = this.context, proc = ctx.createScriptProcessor(2048, 1, 1);
        rec.rate = ctx.sampleRate;
        proc.onaudioprocess = (event) => { if (rec.on) rec.chunks.push(new Float32Array(event.inputBuffer.getChannelData(0))); };
        connect.call(this, proc);
        connect.call(proc, ctx.destination);
      }
      return result;
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (rec.on) {
        const stack = (new Error().stack || '').split('\n').slice(2, 6).map((l) => l.replace(/^\s*at\s+/, '').replace(/https?:\/\/[^/]+/, '')).join(' < ');
        rec.starts.push({ t: +((performance.now() - rec.t0) / 1000).toFixed(2), loop: this.loop,
          len: this.buffer ? +this.buffer.duration.toFixed(2) : 0, stack });
      }
      return start.apply(this, args);
    };
  });
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&level=${level}${sw}`);
  await page.mouse.click(400, 200);
  await page.evaluate((lv) => window.__game.launch(lv, 'scanyah-r450', { ai: 0, laps: 3, trailer: 'tanker-fuel',
    traffic: lv === 'highway' ? 8 : 0 }), level);
  await page.waitForFunction(() => window.__game.audio.state === 'running', null, { timeout: 15000 });
  await page.evaluate(async () => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    const driver = auto.createAutoDriver(game.level.subtrack);
    window.__drive = true;
    game.input.update = () => window.__drive ? { ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false }
      : { steer: 0, throttle: 0, brake: 0, handbrake: false, reverse: 0, shiftUp: false, shiftDown: false };
  });
  await page.waitForTimeout(10000);
  const info = await page.evaluate(async (secs) => {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const { startRoll } = await import('/src/roll.ts');
    const game = window.__game, car = game.car, trailer = car.trailer, rec = window.__rec, log = [];
    const ac = await import('/src/audiocrash.ts'), seen = new Set(); rec.crash = [];
    const poll = setInterval(() => { for (const e of ac.CRASH_LOG) if (!seen.has(e)) { seen.add(e); rec.crash.push({ t: +((performance.now() - rec.t0) / 1000).toFixed(2), key: e.key, tier: e.tier, size: +e.size.toFixed(2), kind: e.kind, own: e.isOwn, level: +e.level.toFixed(3) }); } }, 40);
    rec.chunks.length = 0; rec.starts.length = 0; rec.on = true; rec.t0 = performance.now();
    await wait(1000);
    const speed = Math.hypot(car.vx, car.vy);
    window.__drive = false;
    startRoll(car, 1, 20); car.roll.w = 8;
    startRoll(trailer, 1, 14); trailer.pinFree = true;
    const tipAt = (performance.now() - rec.t0) / 1000;
    for (let s = 0; s < secs; s++) {
      await wait(1000);
      log.push({ s, litres: Math.round(trailer.litres), leak: Math.round(trailer.leakLps || 0), cab: car.roll?.phase ?? null,
        tr: trailer.roll?.phase ?? null, v: +Math.hypot(car.vx, car.vy).toFixed(2), tv: +Math.hypot(trailer.vx || 0, trailer.vy || 0).toFixed(2) });
    }
    rec.on = false; clearInterval(poll);
    return { speed, tipAt, log };
  }, secs);
  const rec = await page.evaluate(() => {
    const r = window.__rec, n = r.chunks.reduce((a, c) => a + c.length, 0), all = new Int16Array(n);
    let o = 0; for (const c of r.chunks) { for (let i = 0; i < c.length; i++) all[o++] = Math.max(-32768, Math.min(32767, Math.round(c[i] * 32767))); }
    let bin = ''; const u8 = new Uint8Array(all.buffer);
    for (let i = 0; i < u8.length; i += 8192) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
    return { rate: r.rate, b64: btoa(bin), starts: r.starts, crash: r.crash };
  });
  const pcm = Buffer.from(rec.b64, 'base64'), hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16);
  hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(rec.rate, 24); hdr.writeUInt32LE(rec.rate * 2, 28);
  hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
  writeFileSync(out, Buffer.concat([hdr, pcm]));
  writeFileSync(out + '.json', JSON.stringify({ info, starts: rec.starts, crash: rec.crash }, null, 1));
  console.log('speed', info.speed.toFixed(1), 'tipAt', info.tipAt.toFixed(2), 'starts', rec.starts.length);
  console.log(info.log.map((r) => JSON.stringify(r)).join('\n'));
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
