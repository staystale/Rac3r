// enginelevelrender.mjs - the BROWSER RENDER of the engine level tools (tools/enginelevelbake.mjs,
// tools/enginelevelcheck.mjs): the game's own sample voice (createSampleVoice with the car's family,
// variant and toneOfCar) rendered offline, K-weighted dB of 1.2-2.4 s. renderJob runs in the page.
import { launchBrowser, startServer, gotoGame, extraQuery } from './browser.mjs';

/**
 * Runs a job in the page of the game (sound test page, so no race starts).
 * @param {object} job {kind: 'curve'|'cars'|'clip', ...}
 * @param {boolean} levelOn the page link has ?enginelevel=1
 * @returns {Promise<any>} what the job returns
 */
export async function runRender(job, levelOn) {
  const srv = await startServer();
  const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } }))
      .newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await gotoGame(page, srv.url + '/?menu=1&guide=0&soundtest=1' + (levelOn ? '&enginelevel=1' : '') + extraQuery(),
      'window.__levelRun');
    const out = await page.evaluate(renderJob, job);
    if (errors.length) console.log('PAGE ERRORS', errors.join(' | '));
    return out;
  } finally {
    await browser.close();
    srv.stop();
  }
}

/**
 * The page-side job (self-contained: it is sent to the page as text).
 * @param {object} job the job
 * @returns {Promise<any>} the result
 */
async function renderJob(job) {
  const S = await import('/src/audiosamples.ts'), C = await import('/src/cars.ts');
  const V = await import('/src/vehicle.ts'), F = await import('/src/enginefamily.ts');
  const L = await import('/src/carlevels.ts');
  const base = '/assets/sound/', man = await S.fetchManifest(base), rate = man.sampleRate;
  const banks = new Map();
  const coefs = (kind, freq, qual, gain = 0) => {
    const w = 2 * Math.PI * freq / rate, c = Math.cos(w), s = Math.sin(w);
    if (kind === 'hp') {
      const al = s / (2 * qual), a0 = 1 + al;
      return [(1 + c) / 2 / a0, -(1 + c) / a0, (1 + c) / 2 / a0, -2 * c / a0, (1 - al) / a0];
    }
    const A = 10 ** (gain / 40), al = s / (2 * qual), r = 2 * Math.sqrt(A) * al;
    const a0 = (A + 1) - (A - 1) * c + r;
    return [A * ((A + 1) + (A - 1) * c + r) / a0, -2 * A * ((A - 1) + (A + 1) * c) / a0,
      A * ((A + 1) + (A - 1) * c - r) / a0, 2 * ((A - 1) - (A + 1) * c) / a0,
      ((A + 1) - (A - 1) * c - r) / a0];
  };
  const biquad = (x, [b0, b1, b2, a1, a2]) => {
    const y = new Float64Array(x.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) {
      const y0 = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = x[i]; y2 = y1; y1 = y0; y[i] = y0;
    }
    return y;
  };
  const HP = coefs('hp', 38, 0.5), HS = coefs('hs', 1500, 0.707, 4);
  const kdb = (data) => {
    const slice = Float64Array.from(data.subarray(Math.round(1.0 * rate), Math.round(2.4 * rate)));
    const w = biquad(biquad(slice, HP), HS), from = Math.round(0.2 * rate);
    let sum = 0;
    for (let i = from; i < w.length; i++) sum += w[i] * w[i];
    return Math.round(100 * 10 * Math.log10(sum / (w.length - from))) / 100;
  };
  const bankOf = async (fam, variant) => {
    const key = fam + variant;
    if (!banks.has(key)) {
      banks.set(key, await S.loadBank(new OfflineAudioContext(1, 1000, rate), man, fam, variant,
        base));
    }
    return banks.get(key);
  };
  const play = async (bank, tone, seconds, steps) => {
    const ctx = new OfflineAudioContext(1, Math.round(rate * seconds), rate);
    const voice = S.createSampleVoice(ctx, ctx.destination, bank, tone);
    for (let t = 0; t < seconds - 0.1; t += 1 / 60) voice.update(steps(t), t);
    return (await ctx.startRendering()).getChannelData(0);
  };
  const level = async (bank, tone, rpm, throttle) => kdb(await play(bank, tone, 2.6,
    () => ({ rpm, throttle, boost: 0, gear: 3 })));
  if (job.kind === 'curve') {
    const out = {};
    for (const [fam, entry] of Object.entries(man.families)) {
      for (const variant of Object.keys(entry.variants)) {
        const bank = await bankOf(fam, variant);
        const zeros = new Array(job.nodes).fill(0);
        if (bank.level) bank.level.curve = { on: zeros, off: zeros };
        const low = entry.points[0] * 0.5, high = entry.points[entry.points.length - 1] * 1.2;
        for (const [load, throttle] of [['on', 1], ['off', 0]]) {
          const row = [];
          for (let node = 0; node < job.nodes; node++) {
            const rpm = low + (high - low) * node / (job.nodes - 1);
            row.push(await level(bank, { rate: 1, shelfDb: 0, span: [0, 1] }, rpm, throttle));
          }
          out[fam + variant + '.' + load] = row;
        }
      }
    }
    return out;
  }
  if (job.kind === 'sweep') {
    const out = {}, tone = { rate: 1, shelfDb: 0, span: [0, 1] };
    for (const item of job.items) {
      const bank = await bankOf(item.fam, item.variant), row = [];
      for (const throttle of [1, 0.3]) {
        for (let rpm = item.from; rpm <= item.to; rpm += 250) {
          row.push([throttle, rpm, await level(bank, tone, rpm, throttle)]);
        }
      }
      out[item.fam + item.variant] = row;
    }
    return out;
  }
  if (job.kind === 'clip') {
    const out = {};
    for (const id of job.ids) {
      const spec = V.makeCar(id).spec, fam = F.familyOfCar(id, spec.cyl);
      const variant = F.variantFor(fam, L.stockLevels(id)?.engine);
      const tone = S.toneOfCar(id, F.litresOfCar(id), [spec.idleRpm, spec.redline]);
      const low = spec.idleRpm, high = 0.9 * spec.redline, hold = 0.3, sweep = 2.7;
      const data = await play(await bankOf(fam, variant), tone, hold + sweep + 0.2, (t) => ({
        rpm: low + (high - low) * Math.max(0, Math.min(1, (t - hold) / sweep)),
        throttle: 1, boost: 0, gear: 3 }));
      const pcm = new Int16Array(data.length);
      for (let i = 0; i < data.length; i++) {
        const fade = Math.min(1, (data.length - i) / (0.1 * rate));
        pcm[i] = Math.max(-32768, Math.min(32767, Math.round(data[i] * fade * 32767)));
      }
      let text = '';
      const bytes = new Uint8Array(pcm.buffer);
      for (let i = 0; i < bytes.length; i += 8192) {
        text += String.fromCharCode(...bytes.subarray(i, i + 8192));
      }
      out[id] = { rate, base64: btoa(text) };
    }
    return out;
  }
  const rows = [];
  for (const id of C.CAR_IDS) {
    const spec = V.makeCar(id).spec, fam = F.familyOfCar(id, spec.cyl);
    const variant = F.variantFor(fam, L.stockLevels(id)?.engine), litres = F.litresOfCar(id);
    const tone = S.toneOfCar(id, litres, [spec.idleRpm, spec.redline]);
    const bank = await bankOf(fam, variant), idle = spec.idleRpm, red = spec.redline;
    const sweep = [];
    for (const throttle of [0.3, 1]) {
      for (let step = 0; step <= 8; step++) {
        sweep.push(await level(bank, tone, idle + (red - idle) * step / 8, throttle));
      }
    }
    rows.push({ id, fam, variant, litres, idle, red, sweep,
      idleDb: await level(bank, tone, idle, 0),
      midDb: await level(bank, tone, idle + 0.45 * (red - idle), 0.5),
      hiDb: await level(bank, tone, 0.92 * red, 1) });
  }
  return rows;
}
