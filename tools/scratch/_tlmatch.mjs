// which recording (tools/sounds/rec/tl-*.mp3) each processed pick (tools/scratch/out/picks/*.wav)
// was cut from: decode them in the browser and match the RMS envelopes (50 Hz)
import { readdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const mp3s = readdirSync('tools/sounds/rec').filter(f => f.startsWith('tl-') && f.endsWith('.mp3'));
const picks = readdirSync('tools/scratch/out/picks').filter(f => f.endsWith('.wav'));
const srv = await startServer(); const b = await launchBrowser();
const p = await (await b.newContext({ viewport: { width: 400, height: 300 } })).newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&noaudio=1');
const out = await p.evaluate(async ([mp3s, picks]) => {
  const ctx = new OfflineAudioContext(1, 22050, 22050);
  const env = (a) => { const e = []; for (let s = 0; s + 441 <= a.length; s += 441) { let sum = 0; for (let i = s; i < s + 441; i++) sum += a[i] * a[i]; e.push(Math.log10(Math.sqrt(sum / 441) + 1e-4)); } return e; };
  const srcs = {};
  for (const f of mp3s) { const buf = await ctx.decodeAudioData(await (await fetch('/tools/sounds/rec/' + f)).arrayBuffer()); srcs[f] = { env: env(buf.getChannelData(0)), dur: buf.duration }; }
  const res = [];
  for (const f of picks) {
    const bytes = new Int16Array((await (await fetch('/tools/scratch/out/picks/' + f)).arrayBuffer()).slice(44));
    const a = Float32Array.from(bytes, v => v / 32768), pe = env(a);
    let best = { corr: -2 };
    for (const [name, s] of Object.entries(srcs)) {
      const n = pe.length; if (s.env.length < n) continue;
      const pm = pe.reduce((x, y) => x + y, 0) / n;
      for (let off = 0; off + n <= s.env.length; off++) {
        let sm = 0; for (let i = 0; i < n; i++) sm += s.env[off + i]; sm /= n;
        let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { const x = pe[i] - pm, y = s.env[off + i] - sm; sxy += x * y; sxx += x * x; syy += y * y; }
        const corr = sxy / Math.sqrt(sxx * syy + 1e-12);
        if (corr > best.corr) best = { corr, name, off: off / 50, dur: s.dur };
      }
    }
    res.push(f + ' <- ' + best.name + ' at ' + best.off + ' s (corr ' + best.corr.toFixed(3) + ', source ' + best.dur.toFixed(1) + ' s, pick ' + (a.length / 22050).toFixed(1) + ' s)');
  }
  return res.join('\n');
}, [mp3s, picks]);
console.log(out);
await b.close(); srv.stop();
