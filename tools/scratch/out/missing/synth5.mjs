// synth5.mjs: GENERATED menu sounds v2 (d30) and countdown v2 (d31), timed to the game: a menu press blinks twice over
// PRESS_BLINK_MS = 160 ms (menu/pixelstyle.ts: bright 0-40, dark 40-80, bright 80-120, dark 120-160) then the button acts,
// so tap/back/toggle are four 40 ms steps (a trill) ending at 160 ms; confirm is the same four steps then a held note.
// Countdown: reds at 1 s steps (game/order.ts START_STEP), GO after the third, shown 1.2 s. Output ../cand/d30-*.wav d31-*.wav
import { writeFileSync } from 'node:fs';
import { wav16 } from './make.mjs';
const R = 22050, TAU = 2 * Math.PI;
const norm = (x, db = -6) => { let p = 1e-9; for (const v of x) p = Math.max(p, Math.abs(v)); return x.map((v) => v * 10 ** (db / 20) / p); };
const put = (n, x) => writeFileSync(`../cand/${n}.wav`, wav16(norm(x)));
const lpf = (x, a) => { let y = 0; for (let i = 0; i < x.length; i++) { y += a * (x[i] - y); x[i] = y; } return x; };
// voices: (f, len, t0 pitch glide) -> samples. env: 2 ms attack, exponential decay to ~-30 dB by the end of len
const VOICE = {
  chip: (f, t, p) => ((p % 1) < 0.25 ? 1 : -1) * 0.6,
  saw: (f, t, p) => 2 * (p % 1) - 1,
  zap: (f, t, p) => Math.sin(TAU * p + 3 * Math.exp(-t * 40) * Math.sin(TAU * p * 2.01)),
  bell: (f, t, p) => Math.sin(TAU * p) + 0.4 * Math.sin(TAU * 2 * p) + 0.2 * Math.sin(TAU * 3.01 * p),
  duo: (f, t, p) => (((p % 1) < 0.5 ? 1 : -1) * 0.4 + (2 * (((p * 1.005) % 1)) - 1) * 0.5),
};
function note(kind, f, len, slide = 0) {
  const n = Math.round(len * R), x = new Float64Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / R; ph += f * (1 + slide * t / len) / R;
    x[i] = VOICE[kind](f, t, ph) * Math.min(1, t / 0.002) * Math.exp(-t / len * 3.5) * Math.min(1, (len - t) / 0.004); }
  return kind === 'saw' || kind === 'duo' ? lpf(x, 0.45) : x;
}
const place = (parts) => { const L = Math.max(...parts.map(([at, s]) => Math.round(at * R) + s.length)), o = new Float64Array(L);
  for (const [at, s] of parts) { const a = Math.round(at * R); for (let i = 0; i < s.length; i++) o[a + i] += s[i]; } return o; };
const FAM = [['chip', 'B chip square'], ['saw', 'E saw blip'], ['zap', 'F sci-fi FM zap'], ['bell', 'G musical bell'], ['duo', 'H chip+saw']];
const C6 = 1046.5, E6 = 1318.5, G6 = 1568, C7 = 2093, G5 = 784, C5 = 523.3, E5 = 659.3;
const slideOf = (k) => (k === 'zap' ? 0.15 : 0);
FAM.forEach(([k], i) => {
  const n = i + 1, st = 0.04, step = (f, a) => [a * st, note(k, f, 0.04, slideOf(k))];
  // tap: trill C6/G6 across the four 40 ms steps, last step rings a little longer
  put(`d30-menu-tap-${n}`, place([[0, note(k, C6, 0.04)], [0.04, note(k, G6, 0.04)], [0.08, note(k, C6, 0.04)], [0.12, note(k, G6, 0.07, slideOf(k))]]));
  // back: the same trill falling (G5, E5, C5 low)
  put(`d30-menu-back-${n}`, place([[0, note(k, G6, 0.04)], [0.04, note(k, E6, 0.04)], [0.08, note(k, G5 * 1.5, 0.04)], [0.12, note(k, C5 * 1.5, 0.08)]]));
  // toggle: on = rising two-step (80 ms), then 0.45 s later off = falling two-step
  put(`d30-menu-toggle-${n}`, place([[0, note(k, C6, 0.05)], [0.05, note(k, G6, 0.08)], [0.5, note(k, G6, 0.05)], [0.55, note(k, C6, 0.08)]]));
  // confirm: four rising steps over the 160 ms flash (C6 E6 G6 C7) then the C7 held 0.25 s
  put(`d30-menu-confirm-${n}`, place([[0, note(k, C6, 0.04)], [0.04, note(k, E6, 0.04)], [0.08, note(k, G6, 0.04)], [0.12, note(k, C7, 0.3)], [0.16, note(k, G6 * 1.0, 0.25).map((v) => v * 0.35)]]));
  // reset: one falling glide across the 160 ms flash (C7 down to about C6), then a small up-tick as it acts
  put(`d30-menu-reset-${n}`, place([[0, note(k, C7, 0.16, -0.5)], [0.16, note(k, G6, 0.07)]]));
  // countdown v2: three low beeps at 1 s steps, then GO (higher, held 0.7 s with a short swell)
  const lowF = [220, 220, 220][0] * 2, goF = lowF * 2;
  const beep = (kk, f) => { const x = note(kk, f, 0.22); return x.map((v, j) => v * (j / R < 0.18 ? 1 : 0.5)); };
  const go = (kk, f) => { const m = Math.round(0.7 * R), x = new Float64Array(m); let ph = 0; for (let j = 0; j < m; j++) { const t = j / R; ph += f * (1 + 0.02 * Math.min(1, t / 0.06)) / R;
      x[j] = VOICE[kk](f, t, ph) * Math.min(1, t / 0.004) * (t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 0.15)); } return kk === 'saw' || kk === 'duo' ? lpf(x, 0.45) : x; };
  const gofile = place([[0, beep(k, lowF)], [1, beep(k, lowF)], [2, beep(k, lowF)], [3, go(k, goF)]]);
  put(`d31-countdown-${n}`, gofile);
});
console.log('d30 x4 types x5 families, d31 x5');
