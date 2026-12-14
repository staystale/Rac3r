// decode.mjs - READ-ONLY decode of the downloaded (untrusted) recordings to mono 22050 Hz 16-bit WAVs, using the
// browser's decodeAudioData (no ffmpeg here). Nothing from the downloads is ever run.
//   node tools/scratch/startsounds/decode.mjs <outdir> <file> [file ...]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename } from 'node:path';
import { chromium } from 'playwright';
import { wavBytes } from '../../lib/dsp.mjs';

const [outDir, ...files] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });
try {
  const page = await browser.newPage();
  await page.goto('about:blank');
  for (const file of files) {
    const b64 = readFileSync(file).toString('base64');
    const samples = await page.evaluate(async (data) => {
      const bin = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
      const ctx = new OfflineAudioContext(1, 22050, 22050);
      const buf = await ctx.decodeAudioData(bin.buffer);
      const off = new OfflineAudioContext(1, Math.ceil(buf.duration * 22050), 22050);   // downmix + resample
      const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
      const out = await off.startRendering();
      return Array.from(out.getChannelData(0));
    }, b64);
    const name = basename(file).replace(/\.[^.]+$/, '') + '.wav';
    writeFileSync(`${outDir}/${name}`, wavBytes(Float64Array.from(samples)));
    console.log(name, (samples.length / 22050).toFixed(2), 's');
  }
} finally { await browser.close(); }
