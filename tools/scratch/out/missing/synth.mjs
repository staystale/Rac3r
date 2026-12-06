// synth.mjs: GENERATED arcade UI/race blips, five families that each have the same events, so a family sounds as one set.
// node synth.mjs  -> ../synth/<family>-<event>.wav (16-bit mono 22050, peak -6 dBFS). Seeded/deterministic (no random).
import { writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
const R = 22050, TAU = 2 * Math.PI;
const clamp = (x) => Math.max(-1, Math.min(1, x));
// oscillators by family: (phase 0..1, t, f) -> -1..1
const OSC = {
  soft: (p) => Math.sin(TAU * p) + 0.25 * Math.sin(TAU * 2 * p),                       // A: soft pings
  chip: (p) => (p % 1 < 0.5 ? 1 : -1) * 0.6,                                            // B: chip square
  bell: (p, t) => Math.sin(TAU * p + 2.2 * Math.exp(-t * 18) * Math.sin(TAU * 2 * p)),  // C: FM bell
  pluck: (p, t) => (1 - 4 * Math.abs(((p + 0.25) % 1) - 0.5)) * 0.9 + 0.2 * Math.sin(TAU * 3 * p) * Math.exp(-t * 30), // D: triangle pluck
  saw: (p) => 2 * (p % 1) - 1,                                                           // E: saw blip (low-passed below)
};
const DEC = { soft: 22, chip: 26, bell: 14, pluck: 30, saw: 20 };
function note(fam, f, len, { glide = 0, gain = 1 } = {}) {
  const n = Math.round(len * R), out = new Float64Array(n); let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / R, fr = f * (1 + glide * t / len);
    ph += fr / R;
    let v = OSC[fam](ph, t);
    if (fam === 'saw') { const a = 0.25 + 0.5 * Math.exp(-t * 12); lp += a * (v - lp); v = lp * 1.6; }
    const env = Math.exp(-t * DEC[fam]) * Math.min(1, t / 0.002) * Math.min(1, (len - t) / 0.01);
    out[i] = clamp(v * env * gain);
  }
  return out;
}
const seq = (parts) => { const total = Math.max(...parts.map(([at, s]) => Math.round(at * R) + s.length)), out = new Float64Array(total);
  for (const [at, s] of parts) { const o = Math.round(at * R); for (let i = 0; i < s.length; i++) out[o + i] += s[i]; } return out; };
const N = { C4: 261.6, G4: 392, C5: 523.3, E5: 659.3, G5: 784, A5: 880, C6: 1046.5, E6: 1318.5, G3: 196, C3: 130.8 };
const EVENTS = (fam) => ({
  tap: note(fam, N.C5, 0.09),
  back: seq([[0, note(fam, N.G4, 0.07)], [0.06, note(fam, N.C4, 0.12)]]),
  tick: note(fam, N.C6 * 1.2, 0.03, { gain: 0.8 }),
  on: seq([[0, note(fam, N.C5, 0.06)], [0.05, note(fam, N.G5, 0.1)]]),
  off: seq([[0, note(fam, N.G5, 0.06)], [0.05, note(fam, N.C5, 0.1)]]),
  confirm: seq([[0, note(fam, N.C5, 0.1)], [0.08, note(fam, N.E5, 0.1)], [0.16, note(fam, N.G5, 0.1)], [0.24, note(fam, N.C6, 0.3)]]),
  checkpoint: seq([[0, note(fam, N.E5, 0.09)], [0.09, note(fam, N.A5, 0.22)]]),
  countdown: note(fam, N.A5, 0.22),
  green: seq([[0, note(fam, N.A5 * 2, 0.5)], [0.02, note(fam, N.A5, 0.5, { gain: 0.6 })]]),
  error: seq([[0, note(fam, N.G3, 0.1)], [0.1, note(fam, N.C3, 0.18)]]),
});
mkdirSync('../synth', { recursive: true });
for (const fam of Object.keys(OSC)) for (const [ev, sig] of Object.entries(EVENTS(fam))) {
  let pk = 1e-9; for (const v of sig) pk = Math.max(pk, Math.abs(v)); const k = 10 ** (-6 / 20) / pk;
  writeFileSync(`../synth/${fam}-${ev}.wav`, wav16(sig.map((v) => v * k)));
}
console.log('5 families x', Object.keys(EVENTS('soft')).join(' '));
