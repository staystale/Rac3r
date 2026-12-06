// var7.mjs: MENU v4: variations of the owner's pick (d36-menu-confirm-jblips = Juhani Junkala powerup3, CC0), by processing the clip:
// octave sub layers, pitch shifts, FM/ring-mod + sweep, alternating-note trills, pulse (hard-limited) + arpeggio, bit-crush + sample-rate cut, echo tails.
// The same recipe is applied to the jblips tap/back/toggle/reset so every confirm has its family (those keep the 160 ms double-flash timing:
// no stretch/extension is applied to them). node var7.mjs -> ../cand/d37-<kind>-<name>.wav, d37-seq-<name>.wav
import { writeFileSync, readFileSync } from 'node:fs';
import { wav16 } from './make.mjs';
const R = 22050, TAU = 2 * Math.PI;
const rd = (f) => { const b = readFileSync(`../cand/${f}.wav`), n = (b.length - 44) >> 1, s = new Float64Array(n); for (let i = 0; i < n; i++) s[i] = b.readInt16LE(44 + 2 * i) / 32768; return s; };
const rs = (x, ratio) => { const n = Math.floor(x.length / ratio), o = new Float64Array(n); for (let i = 0; i < n; i++) { const p = i * ratio, k = Math.floor(p), f = p - k; o[i] = (x[k] || 0) * (1 - f) + (x[k + 1] || 0) * f; } return o; };
const rsSweep = (x, r0, r1) => { const out = []; let p = 0; for (let i = 0; p < x.length - 1; i++) { const r = r0 + (r1 - r0) * Math.min(1, p / x.length); const k = Math.floor(p), f = p - k; out.push(x[k] * (1 - f) + x[k + 1] * f); p += r; } return Float64Array.from(out); };
const mix = (...ps) => { const L = Math.max(...ps.map(([, s, at = 0]) => Math.round(at * R) + s.length)), o = new Float64Array(L); for (const [g, s, at = 0] of ps) { const a = Math.round(at * R); for (let i = 0; i < s.length; i++) o[a + i] += s[i] * g; } return o; };
const crush = (x, bits, div) => { let h = 0; const q = 2 ** (bits - 1); return x.map((v, i) => { if (i % div === 0) h = v; return Math.round(h * q) / q; }); };
const ring = (x, hz, m) => x.map((v, i) => v * (1 - m) + v * Math.sin(TAU * hz * i / R) * m * 1.6);
const lp = (x, a) => { let y = 0; return x.map((v) => (y += a * (v - y))); };
const limit = (x, k) => x.map((v) => Math.max(-1, Math.min(1, v * k)));
const echo = (x, d, g, n) => { const parts = [[1, x]]; for (let k = 1; k <= n; k++) parts.push([g ** k, x, d * k]); return mix(...parts); };
const slotted = (x, ms, ratioB) => { const w = Math.round(ms / 1000 * R), B = rs(x, ratioB), o = new Float64Array(x.length); // a fast alternating-note trill
  for (let i = 0; i < x.length; i++) o[i] = (Math.floor(i / w) % 2 ? (B[i] || 0) : x[i]); return o; };
// recipes: (x, isConfirm) -> samples
const RECIPES = {
  bassy:        (x) => mix([1, x], [0.9, rs(x, 0.5)]),
  bassy2:       (x) => lp(rs(x, 0.75), 0.5),
  long:         (x, c) => (c ? mix([1, x], [0.8, rs(x, 1.26), 0.2], [0.7, rs(x, 1.5), 0.4], [0.5, x, 0.55]) : echo(x, 0.06, 0.5, 2)),
  scifi:        (x) => ring(rsSweep(x, 0.9, 1.35), 440, 0.6),
  trill:        (x) => slotted(x, 28, 1.5),
  retro:        (x, c) => lp(limit(mix([1, x], c ? [0.6, rs(x, 1.26), 0.04] : [0.3, rs(x, 2)]), 6), 0.7),
  crushed:      (x) => crush(x, 3, 4),
  bassy_trill:  (x) => mix([1, slotted(x, 28, 1.5)], [0.8, rs(slotted(x, 28, 1.5), 0.5)]),
  crushed_long: (x, c) => crush(c ? mix([1, x], [0.8, rs(x, 1.26), 0.2], [0.7, rs(x, 1.5), 0.4], [0.5, x, 0.55]) : echo(x, 0.06, 0.5, 2), 3, 3),
  scifi_long:   (x, c) => ring(rsSweep(c ? mix([1, x], [0.8, rs(x, 1.26), 0.2], [0.7, rs(x, 1.5), 0.4], [0.5, x, 0.55]) : echo(x, 0.06, 0.5, 2), 0.9, 1.3), 520, 0.55),
  retro_bassy:  (x) => lp(limit(mix([1, x], [0.9, rs(x, 0.5)]), 8), 0.6),
};
const rmsOf = (x) => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / x.length) || 1e-9; };
const fit = (x, target) => { let pk = 1e-9; for (const v of x) pk = Math.max(pk, Math.abs(v)); const k = Math.min(target / rmsOf(x), 0.9 / pk); return x.map((v) => v * k); };
const trim = (x, sec) => { const n = Math.min(x.length, Math.round(sec * R)), f = Math.round(0.06 * R), o = x.slice(0, n); for (let i = 0; i < f && i < n; i++) o[n - 1 - i] *= i / f; return o; };
const KINDS = ['confirm', 'tap', 'back', 'toggle', 'reset'];
const src = Object.fromEntries(KINDS.map((k) => [k, rd(`d36-menu-${k}-jblips`)]));
writeFileSync('../cand/d37-confirm-0-original.wav', wav16(src.confirm));
const outFiles = {};
for (const [name, fn] of Object.entries(RECIPES)) {
  const o = {};
  for (const k of KINDS) {
    let x;
    if (k === 'toggle') { // on/off pair: process the on half (0-0.5 s) and off half separately so the 160 ms-scale timing stays
      const h = Math.round(0.5 * R); x = mix([1, fn(src.toggle.slice(0, h), false)], [1, fn(src.toggle.slice(h), false), 0.5]);
    } else x = fn(src[k], k === 'confirm');
    if (k === 'reset' || k === 'tap' || k === 'back') x = trim(x, src[k].length / R + 0.05);
    else if (k === 'confirm' && /bassy|retro/.test(name) && !/long/.test(name)) x = trim(x, 0.6);
    o[k] = fit(x, rmsOf(src[k])); writeFileSync(`../cand/d37-${k}-${name}.wav`, wav16(o[k]));
  }
  const seq = mix([1, o.tap, 0.2], [1, o.tap, 1.0], [1, o.back, 1.8], [1, o.toggle, 2.6], [1, o.confirm, 4.0], [1, o.reset, 5.2]);
  writeFileSync(`../cand/d37-seq-${name}.wav`, wav16(seq));
}
writeFileSync('../cand/d37-seq-0-original.wav', wav16(mix(...[['tap', 0.2], ['tap', 1.0], ['back', 1.8], ['toggle', 2.6], ['confirm', 4.0], ['reset', 5.2]].map(([k, t]) => [1, src[k], t]))));
console.log(Object.keys(RECIPES).join(' '));
