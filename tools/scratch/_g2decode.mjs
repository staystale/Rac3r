// _g2decode.mjs: decodes downloaded mp3 files to 16-bit mono 22050 Hz WAVs with the browser's
// decodeAudioData. node tools/scratch/_g2decode.mjs <outdir> <in.mp3> <outname> [<in.mp3> <outname> ...]
import { readFileSync, writeFileSync } from 'node:fs';
import { launchBrowser } from '../lib/browser.mjs';
import { wavBytes } from '../lib/dsp.mjs';
const [outDir, ...pairs] = process.argv.slice(2);
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext()).newPage();
  await page.goto('about:blank');
  for (let i = 0; i < pairs.length; i += 2) {
    const base64 = readFileSync(pairs[i]).toString('base64');
    const samples = await page.evaluate(async (data) => {
      const bytes = Uint8Array.from(atob(data), (ch) => ch.charCodeAt(0));
      const ctx = new AudioContext({ sampleRate: 22050 });
      const buffer = await ctx.decodeAudioData(bytes.buffer);
      const out = new Float32Array(buffer.length);
      for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
        const data2 = buffer.getChannelData(ch);
        for (let j = 0; j < out.length; j++) out[j] += data2[j] / buffer.numberOfChannels;
      }
      return Array.from(out);
    }, base64);
    writeFileSync(`${outDir}/${pairs[i + 1]}`, wavBytes(Float64Array.from(samples)));
    console.log(pairs[i + 1], (samples.length / 22050).toFixed(2) + ' s');
  }
} finally { await browser.close(); }
