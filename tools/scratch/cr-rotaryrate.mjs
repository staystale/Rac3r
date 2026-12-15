// cr-rotaryrate.mjs - pulse rate of the baked rotary loops at three rpms per car: the loop's
// firing count x playbackRate, and the strongest 60-1500 Hz line of the loop played at that rate.
import { FAMILIES, buildEngineLoop } from '../lib/enginebake.mjs';
import { fft, SAMPLE_RATE as RATE } from '../lib/dsp.mjs';

for (const [famId, rotors, rpms] of [['rotary2', 2, [900, 3500, 7000]], ['rotary4', 4, [2500, 6000, 9000]]]) {
  const def = FAMILIES[famId];
  for (const rpm of rpms) {
    // the voice plays the nearest point's loop at rate rpm / pointRpm
    let point = 0;
    def.rpm.forEach((pointRpm, idx) => { if (Math.abs(pointRpm - rpm) < Math.abs(def.rpm[point] - rpm)) point = idx; });
    const loop = buildEngineLoop(famId, 'M', 'on', point);
    const rate = rpm / loop.rpm;
    const firings = rotors * loop.revs, secs = loop.samples.length / RATE;
    const expected = rotors * rpm / 60, fromLoop = firings / secs * rate;
    // the spectrum of the loop played at that rate: resample (linear) one second
    const N = 16384, re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const pos = i * rate, base = Math.floor(pos), frac = pos - base, len = loop.samples.length;
      const val = loop.samples[base % len] * (1 - frac) + loop.samples[(base + 1) % len] * frac;
      re[i] = val * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
    }
    fft(re, im);
    let best = 0, bestK = 0;
    for (let k = 1; k < N / 2; k++) {
      const hz = k * RATE / N, pow = re[k] ** 2 + im[k] ** 2;
      if (hz > 60 && hz < 1500 && pow > best) { best = pow; bestK = k; }
    }
    console.log(`${famId} ${rpm} rpm: expected ${expected.toFixed(1)} Hz, loop firings x rate ${fromLoop.toFixed(1)} Hz, strongest line ${(bestK * RATE / N).toFixed(1)} Hz (loop point ${loop.rpm.toFixed(0)} rpm, rate ${rate.toFixed(3)})`);
  }
}
