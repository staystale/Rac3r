// _radiusarc.mjs - the line's and the cab's turn and arc between two progress marks (m) from _rigradius.mjs output.
import { readFileSync } from 'node:fs';
const rows = JSON.parse(readFileSync(process.argv[2], 'utf8').split('\n')[0]);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
for (const [from, to] of [[70, 80], [80, 90], [90, 100], [80, 100], [100, 110]]) {
  const a = rows.find((r) => r.prog >= from), b = rows.find((r) => r.prog >= to);
  if (!a || !b) continue;
  const lineTurn = wrap(b.ph - a.ph), cabTurn = wrap(b.ch - a.ch);
  let lineArc = 0, cabArc = 0;
  const seg = rows.filter((r) => r.t >= a.t && r.t <= b.t);
  for (let i = 1; i < seg.length; i++) { lineArc += Math.hypot(seg[i].px - seg[i - 1].px, seg[i].py - seg[i - 1].py); cabArc += Math.hypot(seg[i].cx - seg[i - 1].cx, seg[i].cy - seg[i - 1].cy); }
  console.log(`p${from}-${to}: line turn ${(lineTurn * 57.3).toFixed(1)} deg over ${lineArc.toFixed(1)} m -> R ${(lineArc / Math.abs(lineTurn)).toFixed(0)} m; cab turn ${(cabTurn * 57.3).toFixed(1)} deg over ${cabArc.toFixed(1)} m -> R ${(cabArc / Math.abs(cabTurn)).toFixed(0)} m`);
}
