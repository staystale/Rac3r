// synth6.mjs: menu sounds v3, a jsfxr/bfxr-style retro synth: square/pulse/saw/noise/FM voices, fast pitch sweeps, arpeggio steps,
// bit-crush + sample-rate reduction, detune. 8 families x {tap, back, toggle, confirm, reset} + a sequence file per family.
// Timed to the 160 ms double press flash (menu/pixelstyle.ts PRESS_BLINK_MS): a hit on the first blink (0 ms), a second hit/trill on the
// second blink (80 ms), the tail ends near 160 ms. Fully deterministic (seeded noise). node synth6.mjs -> ../cand/d36-menu-<kind>-<family>.wav
import { writeFileSync } from 'node:fs';
import { wav16 } from './make.mjs';
const R = 22050, TAU = 2 * Math.PI;
let seed = 12345; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
// one voice hit. p: {wave: sq|saw|tri|noise|fm|stab, f, slide (per second, ratio), len, duty, bits, div, env: pluck|flat, arp:[ratio, atS], vib:[Hz, depth], det}
function hit(p) {
  const n = Math.round(p.len * R), x = new Float64Array(n); let ph = 0, ph2 = 0, held = 0, nz = rnd();
  for (let i = 0; i < n; i++) {
    const t = i / R, u = t / p.len;
    let f = p.f * (1 + (p.slide || 0) * t) * (p.arp && t >= p.arp[1] ? p.arp[0] : 1);
    if (p.vib) f *= 1 + p.vib[1] * Math.sin(TAU * p.vib[0] * t);
    ph += f / R; ph2 += f * (1 + (p.det || 0)) / R;
    const duty = p.duty ?? 0.5; let v;
    switch (p.wave) {
      case 'sq': v = (ph % 1) < duty ? 1 : -1; break;
      case 'saw': v = 2 * (ph % 1) - 1; break;
      case 'tri': v = 1 - 4 * Math.abs((ph % 1) - 0.5); break;
      case 'noise': if (i % (p.nz || 2) === 0) nz = rnd(); v = nz; break;
      case 'fm': v = Math.sin(TAU * ph + (p.idx || 4) * (1 - u) * Math.sin(TAU * ph * (p.ratio || 2))); break;
      case 'stab': v = ((2 * (ph % 1) - 1) + (2 * (ph2 % 1) - 1)) * 0.5; break;
      default: v = 0;
    }
    if (p.mix) v = v * (1 - p.mix) + rnd() * p.mix;      // noise mixed in
    if (p.div > 1) { if (i % p.div === 0) held = v; v = held; } // sample-rate reduction
    if (p.bits) { const q = 2 ** (p.bits - 1); v = Math.round(v * q) / q; } // bit crush
    const env = p.env === 'flat' ? Math.min(1, (1 - u) * 6) : Math.exp(-u * 4.5);
    x[i] = v * env * Math.min(1, t / 0.001);
  }
  return x;
}
const place = (parts) => { const L = Math.max(...parts.map(([at, s]) => Math.round(at * R) + s.length)), o = new Float64Array(L);
  for (const [at, s] of parts) { const a = Math.round(at * R); for (let i = 0; i < s.length; i++) o[a + i] += s[i]; } return o; };
// FAMILIES: a base voice each (pitch Hz = the 'tap' first hit)
const FAM = {
  laser:   { wave: 'sq', f: 1900, slide: -5.5, duty: 0.25, bits: 5, div: 1, env: 'pluck' },
  coin:    { wave: 'sq', f: 988, duty: 0.5, bits: 6, div: 1, env: 'flat', arp: [1.5, 0.045] },
  powerup: { wave: 'sq', f: 523, duty: 0.125, bits: 6, div: 1, env: 'flat', arp: [1.26, 0.03], slide: 0.9 },
  chirp:   { wave: 'saw', f: 700, slide: 7, bits: 3, div: 3, env: 'pluck' },
  scifi:   { wave: 'tri', f: 1320, vib: [38, 0.05], bits: 5, div: 2, env: 'flat' },
  noise:   { wave: 'noise', f: 1, nz: 2, bits: 4, div: 1, env: 'pluck', mix: 0 },
  fmlaser: { wave: 'fm', f: 1500, slide: -4, idx: 6, ratio: 2.01, bits: 6, div: 1, env: 'pluck' },
  stab:    { wave: 'stab', f: 440, det: 0.012, bits: 8, div: 2, env: 'pluck', slide: 1.5 },
};
// kind -> hits: [atS, lenS, pitch multiplier, slide add (per s ratio)]
const KINDS = {
  tap:     [[0, 0.07, 1, 0], [0.08, 0.09, 1.5, 0]],
  back:    [[0, 0.07, 1.5, 0], [0.08, 0.1, 0.75, 0]],
  confirm: [[0, 0.06, 1, 0], [0.08, 0.06, 1.25, 0], [0.16, 0.3, 1.5, 0]],
  reset:   [[0, 0.16, 2, -4], [0.16, 0.08, 0.7, 0]],
  on:      [[0, 0.06, 1, 0], [0.08, 0.1, 1.5, 0]],
  off:     [[0, 0.06, 1.5, 0], [0.08, 0.1, 1, 0]],
};
function render(fam, kind) {
  const b = FAM[fam];
  return place(KINDS[kind].map(([at, len, m, sl]) => { const v = { ...b, len, f: b.f * m, slide: (b.slide || 0) + sl };
    if (fam === 'noise') { v.nz = Math.max(1, Math.round(6 / m)); v.mix = 0; // a pitched noise click: lower/higher grain per hit
      const tone = hit({ wave: 'sq', f: 1200 * m, duty: 0.5, bits: 4, len: len * 0.5, env: 'pluck' }).map((s) => s * 0.4); const nz = hit(v);
      return [at, nz.map((s, i) => s + (tone[i] || 0))]; }
    return [at, hit(v)]; }));
}
const norm = (x) => { let sq = 0, pk = 1e-9; for (const v of x) { sq += v * v; pk = Math.max(pk, Math.abs(v)); } const rms = Math.sqrt(sq / x.length) || 1e-9;
  const k = Math.min(10 ** (-18 / 20) / rms, 10 ** (-3 / 20) / pk); return x.map((v) => v * k); };
const files = {};
for (const fam of Object.keys(FAM)) {
  const out = {};
  for (const kind of ['tap', 'back', 'confirm', 'reset']) out[kind] = norm(render(fam, kind));
  out.toggle = norm(place([[0, render(fam, 'on')], [0.5, render(fam, 'off')]]));
  for (const [kind, x] of Object.entries(out)) writeFileSync(`../cand/d36-menu-${kind}-${fam}.wav`, wav16(x));
  const seq = place([[0.2, out.tap], [1.0, out.tap], [1.8, out.back], [2.6, out.toggle], [4.0, out.confirm], [5.0, out.reset]]);
  writeFileSync(`../cand/d36-menu-seq-${fam}.wav`, wav16(seq));
}
console.log(Object.keys(FAM).join(' '));
