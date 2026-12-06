import { readFileSync } from 'node:fs';
import { readWav, windowPower, SAMPLE_RATE } from '../lib/dsp.mjs';
const share = (sig) => { const s = [0, 0, 0]; const size = 1024;
  for (let st = 0; st + size <= sig.length; st += 512) { const p = windowPower(sig, st, size);
    for (let b = 1; b < p.length; b++) { const hz = b * SAMPLE_RATE / size; s[hz < 500 ? 0 : hz < 2000 ? 1 : 2] += p[b]; } }
  const t = s[0] + s[1] + s[2]; return s.map((v) => Math.round(100 * v / t)).join('/'); };
for (const n of ['skid-5', 'skid-6']) console.log(n, '<0.5k/0.5-2k/>2k before', share(readWav(readFileSync(`tools/sounds/rec/road-${n}-loop.wav`))), 'after', share(readWav(readFileSync(`assets/sound/roadfx/${n}-loop.wav`))));
