// _soundaudit.mjs - THE IMPACT AUDIT IN THE REAL GAME (scratch, ?soundlevels job): every kind a car can hit, at 30 and 60 km/h, in the
// real sim with the real sound code (stepCrashSounds -> audio.crashes) and the master output tapped. The beds are cut (every LOOPING
// buffer source is never started) so only the one-shots reach the tap; each case: the object put ahead of the car, the car launched
// at it, then what started (call site of each AudioBufferSource.start), what the crash log says, and the K-weighted momentary
// loudness of the output (dB against the i4 engine at cruise = REF_DBFS, the level table's 0 dB: tools/soundlevels.mjs).
//   SW=off|on  KINDS=cone,chevron  SPEEDS=30,60  CHECK_PORT=8188  OUT=file.json  node tools/scratch/_soundaudit.mjs
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { biquad } from '../lib/dsp.mjs';

const sw = process.env.SW === 'on' ? '&soundlevels=1' : '', out = process.env.OUT || 'soundaudit.json';
const SPEEDS = (process.env.SPEEDS || '30,60').split(',').map(Number);
// -18.4 dBFS: the K-weighted loudness of the i4 at cruise (tools/scratch/out/polish/levels.txt, "0 dB = -18.4 dB")
const REF_DBFS = -18.4;
// [name, kind, extra fields]: loose things put in front of the car; 'load' = thrown off a trailer (part: true, fromLoad)
const LOOSE = [['cone', 'cone'], ['tapepost', 'tapepost'], ['chevron', 'chevron'], ['flag', 'flag'], ['tyre', 'tyre'],
  ['tyrestack', 'tyrestack'], ['bale', 'bale'], ['barrel', 'barrel'], ['bin', 'bin'], ['cushion', 'cushion'],
  ['pallet', 'pallet'], ['palletstack', 'palletstack'], ['box', 'box'], ['crate', 'crate'], ['sandbag', 'sandbag'],
  ['pipe', 'pipe'], ['log', 'log'], ['container', 'container'], ['stone', 'stone'], ['stonemid', 'stonemid'],
  ['stonebig', 'stonebig'], ['woodrail', 'woodrail'], ['woodpost', 'woodpost'], ['fencepost', 'fencepost'],
  ['cactus', 'cactus'], ['barrelcactus', 'barrelcactus'], ['tumbleweed', 'tumbleweed'], ['skull', 'skull'],
  ['sheep', 'sheep'], ['cow', 'cow'], ['mesh (shred)', 'mesh', { part: true }],
  ['pallet (load)', 'pallet', { part: true, fromLoad: true }], ['palletstack (load)', 'palletstack', { part: true, fromLoad: true }],
  ['box (load)', 'box', { part: true, fromLoad: true }], ['crate (load)', 'crate', { part: true, fromLoad: true }],
  ['pipe (load)', 'pipe', { part: true, fromLoad: true }], ['log (load)', 'log', { part: true, fromLoad: true }],
  ['container (load)', 'container', { part: true, fromLoad: true }],
  ['woodrail (shred)', 'woodrail', { part: true }], ['woodpost (shred)', 'woodpost', { part: true }],
  ['bumper (part)', 'bumper', { part: true }], ['panel (part)', 'panel', { part: true }], ['mirror (part)', 'mirror', { part: true }],
  ['engine (part)', 'engine', { part: true }], ['exhaust (part)', 'exhaust', { part: true }]];
// the fixed things (damage.ts hit: the crash by the size = the closing speed, and the object's layer)
const STATIC = ['wall', 'pitwall', 'jersey', 'armco', 'fence', 'catchfence', 'woodfence', 'building', 'rock', 'tree', 'lamp',
  'streetlight', 'floodlight', 'pylon', 'gantry', 'tower', 'block', 'grandstand', 'car', 'truck', 'parkedcar', 'marshal',
  'board', 'sculpture', 'hangar', 'garagerow', 'bridge', 'tunnel'];
const only = process.env.KINDS ? process.env.KINDS.split(',') : null;
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await page.addInitScript(() => {
    const rec = window.__rec = { chunks: [], rate: 0, n: 0, starts: [], on: false };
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
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      // (the beds are cut: engine, road, rain and wind are loops, stopped as they start; never skipped, the game waits on them)
      if (this.loop) { const began = start.apply(this, args); try { this.stop(this.context.currentTime + 0.005); } catch (e) { /* already stopped */ } return began; }
      const stack = (new Error().stack || '').split('\n').slice(2, 10).map((l) => (l.match(/\/(\w+)\.ts/) || [])[1]).filter(Boolean);
      // (the car's puddle splashes and road thumps are not the hit: never started)
      if (stack.includes('watersound') || stack.includes('audioroad')) return undefined;
      if (rec.on) {
        rec.starts.push({ n: rec.n, len: this.buffer ? +this.buffer.duration.toFixed(2) : 0, site: [...new Set(stack)].join('<') });
      }
      return start.apply(this, args);
    };
  });
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&level=thruston${sw}`);
  await page.mouse.click(400, 200);
  await page.evaluate(() => window.__game.launch('thruston', 'hatch-rwd', { ai: 0, laps: 3, traffic: 0 }));
  await page.waitForFunction(() => window.__game.audio.state === 'running', null, { timeout: 15000 });
  await page.waitForTimeout(2500);
  const cases = [];
  for (const kmh of SPEEDS) {
    for (const [name, kind, extra] of LOOSE) if (!only || only.includes(name) || only.includes(kind)) cases.push({ name, kind, extra: extra || null, kmh, isStatic: false });
    for (const kind of STATIC) if (!only || only.includes(kind)) cases.push({ name: kind, kind, extra: null, kmh, isStatic: true });
  }
  const result = await page.evaluate(async (cases) => {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const { reset } = await import('/src/vehicle.ts');
    const game = window.__game, car = game.car, rec = window.__rec, audio = game.audio, rows = [];
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: false, reverse: 0, shiftUp: false, shiftDown: false });
    // (a first crash loads the crash bank and its layers)
    audio.crashes([{ size: 12, kind: 'wall', isWheelHit: false, isOwn: true, distanceM: 0 }], [], 0.016);
    await wait(3000);
    const ac = await import('/src/audiocrash.ts');
    const home = { x: car.x, y: car.y, h: car.heading };
    for (const one of cases) {
      const speed = one.kmh / 3.6, seen = new Set(ac.CRASH_LOG);
      let contactN = null;
      game.cones.list.length = 0; game.cones.rebuildGrid();
      reset(car, home.x, home.y, home.h);
      const fx = Math.cos(home.h), fy = Math.sin(home.h);
      car.vx = fx * speed; car.vy = fy * speed;
      rec.chunks.length = 0; rec.starts.length = 0; rec.n = 0; rec.on = true;
      let obj = null;
      if (one.isStatic) {
        // (the car's speed change into a fixed thing is about its closing speed: damage.ts, head-on 50 km/h = 14)
        await wait(200);
        contactN = rec.n;
        audio.crashes([{ size: speed, kind: one.kind, isWheelHit: false, isOwn: true, distanceM: 0 }], [], 0.016);
      } else {
        const d = 3.6 + speed * 0.12;
        game.cones.add({ kind: one.kind, mode: one.kind === 'tyrestack' ? 'stack' : one.kind === 'tyre' ? 'flat' : ['cone', 'chevron', 'flag', 'tapepost'].includes(one.kind) ? 'cone' : one.kind,
          x: home.x + fx * d, y: home.y + fy * d, hx: home.x + fx * d, hy: home.y + fy * d, vx: 0, vy: 0, ang: 0, spin: 0, down: 0, moved: false,
          mass: { cone: 2, tapepost: 4, chevron: 45, flag: 12, tyre: 12, tyrestack: 38, bale: 250, barrel: 18, bin: 15, cushion: 400, pallet: 20,
            palletstack: 40, box: 4, crate: 30, sandbag: 25, pipe: 120, log: 90, container: 18000, stone: 3, stonemid: 30, stonebig: 150, woodrail: 8, woodpost: 7,
            fencepost: 9, cactus: 150, barrelcactus: 20, tumbleweed: 4, skull: 8, sheep: 12, cow: 250, mesh: 3, bumper: 8, panel: 7, mirror: 1, engine: 140, exhaust: 6 }[one.kind] || 5,
          r: { cone: 0.36, tapepost: 0.15, chevron: 1.1, flag: 0.35, tyre: 0.42, tyrestack: 0.48, bale: 0.8, cow: 1.0, sheep: 0.55, cushion: 0.45, container: 1.3 }[one.kind] || 0.5,
          hitCount: 0, rollDist: 0, flipPhase: 0, flipSpeed: 0, wobblePhase: 0, wobbleAmp: 0, fade: 1, ...(one.extra || {}) });
        game.cones.rebuildGrid();
        obj = game.cones.list[game.cones.list.length - 1];
      }
      for (let tick = 0; tick < 190; tick++) {
        await wait(10);
        if (obj && contactN === null && obj.hitCount > 0) contactN = rec.n;
      }
      rec.on = false;
      const moved = obj ? { moved: !!obj.moved, kind: obj.kind, hits: obj.hitCount, v: +Math.hypot(car.vx, car.vy).toFixed(1), st: game.start.on } : null;
      const crash = ac.CRASH_LOG.filter((e) => !seen.has(e)).map((e) => ({ key: e.key, tier: e.tier, size: +e.size.toFixed(1), level: +e.level.toFixed(3) }));
      const starts = rec.starts.map((s) => ({ t: s.n, len: s.len, site: s.site }));
      let bin = ''; const all = new Int16Array(rec.chunks.reduce((a, c) => a + c.length, 0)); let o = 0;
      for (const c of rec.chunks) for (let i = 0; i < c.length; i++) all[o++] = Math.max(-32768, Math.min(32767, Math.round(c[i] * 32767)));
      const u8 = new Uint8Array(all.buffer);
      for (let i = 0; i < u8.length; i += 8192) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
      rows.push({ ...one, contactN, moved, crash, starts, rate: rec.rate, b64: btoa(bin), speedAfter: Math.hypot(car.vx, car.vy) });
      await wait(900);
    }
    return rows;
  }, cases);
  const RATE = result[0].rate;
  const coefs = (kind, freq, qual, gainDb = 0) => {
    const omega = 2 * Math.PI * freq / RATE, cosw = Math.cos(omega), alpha = Math.sin(omega) / (2 * qual);
    if (kind === 'hp') { const a0 = 1 + alpha; return [(1 + cosw) / 2 / a0, -(1 + cosw) / a0, (1 + cosw) / 2 / a0, -2 * cosw / a0, (1 - alpha) / a0]; }
    const amp = 10 ** (gainDb / 40), root = 2 * Math.sqrt(amp) * alpha, a0 = (amp + 1) - (amp - 1) * cosw + root;
    return [amp * ((amp + 1) + (amp - 1) * cosw + root) / a0, -2 * amp * ((amp - 1) + (amp + 1) * cosw) / a0,
      amp * ((amp + 1) + (amp - 1) * cosw - root) / a0, 2 * ((amp - 1) - (amp + 1) * cosw) / a0, ((amp + 1) - (amp - 1) * cosw - root) / a0];
  };
  const lines = ['name'.padEnd(22) + 'km/h'.padStart(5) + 'moment dB'.padStart(10) + 'peak dBFS'.padStart(10) + '  what played (key tier size level) | sources started'];
  const table = [];
  for (const row of result) {
    const pcm = Buffer.from(row.b64, 'base64'), sig = new Float64Array(pcm.length / 2);
    for (let i = 0; i < sig.length; i++) sig[i] = pcm.readInt16LE(i * 2) / 32767;
    const weighted = biquad(biquad(sig, coefs('hp', 38, 0.5)), coefs('highshelf', 1500, 0.707, 4));
    const win = Math.round(RATE * 0.1), from = Math.max(0, Math.round((row.contactN ?? 0) / 100) * 0 + (row.contactN ?? 0) - Math.round(RATE * 0.05)), to = from + Math.round(RATE * 0.9);
    const pw = [];
    for (let at = from; at + win <= Math.min(to, weighted.length); at += win) { let sum = 0; for (let i = at; i < at + win; i++) sum += weighted[i] ** 2; pw.push(sum / win); }
    let moment = 0;
    for (let i = 0; i + 4 <= pw.length; i++) moment = Math.max(moment, (pw[i] + pw[i + 1] + pw[i + 2] + pw[i + 3]) / 4);
    let peak = 0; for (const v of sig.subarray(from, to)) peak = Math.max(peak, Math.abs(v));
    const momentDb = moment > 1e-9 ? 10 * Math.log10(moment) - REF_DBFS : null, peakDb = peak > 0 ? 20 * Math.log10(peak) : null;
    const sites = [...new Set(row.starts.filter((s) => s.t >= (row.contactN ?? 0) - 2400 && s.t <= (row.contactN ?? 0) + RATE * 0.9).map((s) => s.site.split('<').filter((n) => !['audiocrash', 'audiosfx'].includes(n) || s.site === n).slice(0, 2).join('<')))].join(' ; ');
    const fx = (value) => (value === null ? 'silent' : value.toFixed(1));
    const crash = row.crash.map((c) => `${c.key}/${c.tier}/${c.size}/${c.level}`).join(' ');
    lines.push(row.name.padEnd(22) + String(row.kmh).padStart(5) + fx(momentDb).padStart(10) + fx(peakDb).padStart(10) + '  ' + crash + ' | ' + (row.starts.length ? row.starts.length + ' [' + sites + ']' : 'NONE') + (row.moved ? ` moved=${row.moved.moved} hits=${row.moved.hits} v=${row.moved.v} start=${row.moved.st} kindNow=${row.moved.kind}` : ''));
    table.push({ name: row.name, kmh: row.kmh, momentDb, peakDb, crash: row.crash, starts: row.starts.length, sites, moved: row.moved });
  }
  writeFileSync(out, JSON.stringify(table, null, 1));
  console.log(lines.join('\n'));
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
