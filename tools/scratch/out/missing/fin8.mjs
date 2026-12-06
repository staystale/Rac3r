// fin8.mjs: final menu family (owner pick: crushed) d38-* plus the money flourish d38-money
import { writeFileSync, readFileSync } from 'node:fs';
import { wav16 } from './make.mjs';
const R = 22050, rd = (f) => { const b = readFileSync(`../cand/${f}.wav`), n = (b.length - 44) >> 1, s = new Float64Array(n); for (let i = 0; i < n; i++) s[i] = b.readInt16LE(44 + 2 * i) / 32768; return s; };
const mix = (...ps) => { const L = Math.max(...ps.map(([, s, at = 0]) => Math.round(at * R) + s.length)), o = new Float64Array(L); for (const [g, s, at = 0] of ps) { const a = Math.round(at * R); for (let i = 0; i < s.length; i++) o[a + i] += s[i] * g; } return o; };
const f = { tap: rd('d37-tap-crushed'), back: rd('d37-back-crushed'), confirm: rd('d37-confirm-crushed'), toggle: rd('d37-reset-crushed') };
const tg = rd('d37-toggle-crushed'), n = Math.round(0.075 * R), fade = Math.round(0.02 * R); f.reset = tg.slice(0, n); for (let i = 0; i < fade; i++) f.reset[n - 1 - i] *= i / fade;
for (const [k, x] of Object.entries(f)) writeFileSync(`../cand/d38-menu-${k}.wav`, wav16(x));
writeFileSync('../cand/d38-menu-seq.wav', wav16(mix(...[['tap', 0.2], ['tap', 1.0], ['back', 1.8], ['toggle', 2.6], ['confirm', 3.6], ['reset', 4.6]].map(([k, t]) => [1, f[k], t]))));
const money = rd('d34-money-4'), at = 1.15;
writeFileSync('../cand/d38-money.wav', wav16(mix([0.9, money], [0.8, f.confirm, at])));
console.log('money', (money.length / R).toFixed(2), 's; reset', (f.reset.length / R).toFixed(3), 's');
