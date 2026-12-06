// cut1.mjs: cut the group-1 candidates out of the decoded recordings -> ../cand/*.wav (22050 mono 16-bit, peak -6 dBFS, hard start)
// spec: name: [[src, startS, lenS, rate?, fadeOutS?, fadeInS?], ...]  several pieces are layered (placed at +atS when given as 7th)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { f32, hp2, resample, setPeak, R } from './util.mjs';
mkdirSync('../cand', { recursive: true });
const SPEC = {
 "d36-menu-tap-jblips": [
  [
   "j-Blip4",
   0,
   0.04,
   1,
   0.02,
   0.001,
   0
  ],
  [
   "j-Blip7",
   0,
   0.05,
   1,
   0.02,
   0.001,
   0.08
  ]
 ],
 "d36-menu-back-jblips": [
  [
   "j-Blip7",
   0,
   0.05,
   0.8,
   0.02,
   0.001,
   0
  ],
  [
   "j-Blip4",
   0,
   0.04,
   0.8,
   0.02,
   0.001,
   0.08
  ]
 ],
 "d36-menu-confirm-jblips": [
  [
   "j-powerup3",
   0,
   0.42,
   1,
   0.02,
   0.001,
   0
  ]
 ],
 "d36-menu-reset-jblips": [
  [
   "j-interaction1",
   0,
   0.12,
   1,
   0.02,
   0.001,
   0
  ],
  [
   "j-Blip9",
   0,
   0.07,
   1,
   0.02,
   0.001,
   0.1
  ]
 ],
 "d36-menu-toggle-jblips": [
  [
   "j-pause1_in",
   0,
   0.26,
   1,
   0.02,
   0.001,
   0
  ],
  [
   "j-pause1_out",
   0,
   0.22,
   1,
   0.02,
   0.001,
   0.5
  ]
 ],
 "d36-menu-tap-jbuttons": [
  [
   "j-button10",
   0,
   0.07,
   1,
   0.02,
   0.001,
   0
  ],
  [
   "j-button11",
   0,
   0.09,
   1,
   0.02,
   0.001,
   0.08
  ]
 ],
 "d36-menu-back-jbuttons": [
  [
   "j-button3",
   0,
   0.15,
   1,
   0.02,
   0.001,
   0
  ],
  [
   "j-button10",
   0,
   0.07,
   0.8,
   0.02,
   0.001,
   0.08
  ]
 ],
 "d36-menu-confirm-jbuttons": [
  [
   "j-powerup5",
   0,
   0.23,
   1,
   0.02,
   0.001,
   0
  ]
 ],
 "d36-menu-reset-jbuttons": [
  [
   "j-interaction19",
   0,
   0.17,
   1,
   0.02,
   0.001,
   0
  ]
 ],
 "d36-menu-toggle-jbuttons": [
  [
   "j-pause2_in",
   0,
   0.26,
   1,
   0.02,
   0.001,
   0
  ],
  [
   "j-pause2_out",
   0,
   0.26,
   1,
   0.02,
   0.001,
   0.5
  ]
 ],
 "d36-menu-tap-jmoves": [
  [
   "j-menu_move2",
   0,
   0.06,
   1,
   0.02,
   0.001,
   0
  ],
  [
   "j-menu_move3",
   0,
   0.08,
   1,
   0.02,
   0.001,
   0.08
  ]
 ],
 "d36-menu-back-jmoves": [
  [
   "j-menu_move4",
   0,
   0.05,
   0.8,
   0.02,
   0.001,
   0
  ],
  [
   "j-menu_move1",
   0,
   0.04,
   0.8,
   0.02,
   0.001,
   0.08
  ]
 ],
 "d36-menu-confirm-jmoves": [
  [
   "j-powerup6",
   0,
   0.29,
   1,
   0.02,
   0.001,
   0
  ]
 ],
 "d36-menu-reset-jmoves": [
  [
   "j-interaction26",
   0,
   0.21,
   1,
   0.02,
   0.001,
   0
  ]
 ],
 "d36-menu-toggle-jmoves": [
  [
   "j-pause3_in",
   0,
   0.27,
   1,
   0.02,
   0.001,
   0
  ],
  [
   "j-pause3_out",
   0,
   0.27,
   1,
   0.02,
   0.001,
   0.5
  ]
 ]
}
;
const rep = [];
for (const [name, pieces] of Object.entries(SPEC)) {
  const parts = pieces.map(([src, st, len, rate = 1, fo = 0.05, fi = 0.002, at = 0]) => {
    let x = Float64Array.from(f32(src).subarray(Math.round(st * R), Math.round((st + len) * R)));
    x = hp2(x, 70); if (rate !== 1) x = resample(x, rate); // rate < 1: slower and deeper
    const a = Math.round(fi * R), b = Math.round(fo * R); for (let i = 0; i < a; i++) x[i] *= i / a; for (let i = 0; i < b && i < x.length; i++) x[x.length - 1 - i] *= i / b;
    return { x, at };
  });
  const total = Math.max(...parts.map((p) => Math.round(p.at * R) + p.x.length)), out = new Float64Array(total);
  for (const p of parts) { const o = Math.round(p.at * R); for (let i = 0; i < p.x.length; i++) out[o + i] += p.x[i]; }
  writeFileSync(`../cand/${name}.wav`, wav16(setPeak(out, -6))); rep.push(name + ' ' + (total / R).toFixed(2) + ' s');
}
console.log(rep.length, 'candidates');
