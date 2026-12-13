// _slpremix.mjs - THE PREMIX FOR THE OWNER'S PHONE (scratch, ?soundlevels job). Renders offline through the game's OWN crash code
// (audiocrash.ts playCrashes on an OfflineAudioContext, as tools/soundlevels.mjs does) twice: on the plain page (switch off) and on
// &soundlevels=1 (on), the same hits each time: a chevron board (the pole layer alone, as a loose object plays it), a lamp post (the
// car's crash and the pole layer), a cone (off: nothing plays; on: the tyre thud trimmed -3.9 dB), each at 30 and 60 km/h closing
// speed. Then stitches one wav: for each hit "OFF", a gap, "ON", dry; then the same pairs over the i4 engine at cruise (the engine
// voice's own render, tools/soundlevels.mjs's case). 22050 Hz mono 16 bit.
//   OUT=path.wav  CHECK_PORT=8188  node tools/scratch/_slpremix.mjs
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const out = process.env.OUT || 'soundlevels-premix.wav';
const HITS = [['chevron 30 km/h', 'chevron', 8.3], ['chevron 60 km/h', 'chevron', 16.7], ['lamp post 30 km/h', 'lamp', 8.3],
  ['lamp post 60 km/h', 'lamp', 16.7], ['cone 30 km/h', 'cone', 8.3], ['cone 60 km/h', 'cone', 16.7]];
const CLIP_S = 2.2, GAP_S = 0.5, PAIR_GAP_S = 1.0;
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
const renders = {};
try {
  for (const [label, query] of [['off', ''], ['on', '&soundlevels=1']]) {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await gotoGame(page, `${srv.url}/?menu=1&guide=0&soundtest=1${query}`, 'window.__levelRun');
    renders[label] = await page.evaluate(async ([hits, clipS, isOn]) => {
      const ac = await import('/src/audiocrash.ts'), sm = await import('/src/audiosamples.ts');
      const list = window.__levelList(), bedAt = list.findIndex((one) => one.name === 'engine i4 cruise');
      const rate = (await sm.fetchManifest('assets/sound/')).sampleRate, result = { rate, hits: [], bed: null };
      for (const [label, kind, size] of hits) {
        const ctx = new OfflineAudioContext(1, Math.round(clipS * rate), rate);
        await ac.loadCrashBank(ctx);
        await ac.loadLayerKeys(ctx, ['pole-2', 'pole-4']);
        let events;
        if (kind === 'chevron') events = [{ size, kind: null, isWheelHit: false, isOwn: true, distanceM: 0, layer: 'pole', layerKey: 'pole-2' }];
        else if (kind === 'lamp') events = [{ size, kind: 'lamp', isWheelHit: false, isOwn: true, distanceM: 0, layerKey: 'pole-2' }];
        else events = isOn ? [{ size, kind: 'tyre', isWheelHit: false, isOwn: true, distanceM: 0, trimDb: -3.9 }] : [];
        ctx.suspend(0.3).then(() => { ac.playCrashes(ctx, ctx.destination, ctx.destination, events); return ctx.resume(); });
        result.hits.push({ label, samples: Array.from((await ctx.startRendering()).getChannelData(0)) });
      }
      if (bedAt >= 0) result.bed = await window.__levelRun(bedAt);
      return result;
    }, [HITS, CLIP_S, label === 'on']);
    if (errs.length) console.log('PAGE ERRORS', label, errs.join(' | '));
    await page.close();
  }
} finally { await browser.close(); srv.stop(); }

const rate = renders.off.rate, total = [], marks = [];
const clipN = Math.round(CLIP_S * rate), gapN = Math.round(GAP_S * rate), pairGapN = Math.round(PAIR_GAP_S * rate);
// the bed: 1.4 s of the engine at cruise, looped under a section
const bed = renders.off.bed ? renders.off.bed.slice(Math.round(0.9 * rate), Math.round(2.3 * rate)) : null;
const pushClip = (hit, withBed, startN) => {
  for (let i = 0; i < clipN; i++) {
    const base = withBed && bed ? bed[(startN + i) % bed.length] : 0;
    total[startN + i] = (total[startN + i] ?? 0) + base + (hit ? hit[i] ?? 0 : 0);
  }
};
let at = 0;
for (const withBed of [false, true]) {
  for (let index = 0; index < HITS.length; index++) {
    for (const label of ['off', 'on']) {
      marks.push(`${(at / rate).toFixed(1)} s  ${withBed ? 'over the i4 engine at cruise: ' : 'dry: '}${HITS[index][0]} - ${label.toUpperCase()}`);
      pushClip(renders[label].hits[index].samples, withBed, at);
      at += clipN + gapN;
    }
    at += pairGapN - gapN;
  }
  at += pairGapN;
}
let peak = 0; for (const val of total) peak = Math.max(peak, Math.abs(val ?? 0));
const scale = peak > 0.95 ? 0.95 / peak : 1, pcm = Buffer.alloc(total.length * 2);
for (let i = 0; i < total.length; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, (total[i] ?? 0) * scale)) * 32767), i * 2);
const hdr = Buffer.alloc(44);
hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16);
hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(rate, 24); hdr.writeUInt32LE(rate * 2, 28);
hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
writeFileSync(out, Buffer.concat([hdr, pcm]));
writeFileSync(out.replace(/\.wav$/, '.txt'), marks.join('\n') + `\npeak ${peak.toFixed(2)} scale ${scale.toFixed(2)}\n`);
console.log(marks.join('\n'), '\npeak', peak.toFixed(2), 'scale', scale.toFixed(2), 'length s', (total.length / rate).toFixed(1));
