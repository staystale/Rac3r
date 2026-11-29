// _resetahead.mjs - DIAGNOSTIC (?resetdriven + ?resetfollow): where a reset puts you after you
// cross onto a stretch of the lap you have not raced yet. Per level: the places where another
// stretch, further on round the lap (200 m+), lies within GAP m of the road; at the closest such
// pair a car drives the road 120 m up to A, crosses straight to the nearest point of B (off the
// road between), then drives on along B; after 0, 20, 50, 100, 150, 250 m on B, where its reset
// goes back to (game/drivenspot.ts drivenFrom on the record) - BEHIND the crossing (ok) or on B.
// LEVELS=moanaco,... GAP=30 RESETDRIVEN=1 RESETFOLLOW=1 node tools/scratch/_resetahead.mjs
import * as L from '../../src/lab.ts';
import { noteDriven, drivenFrom, restartDriven } from '../../src/game/drivenspot.ts';
import { lapAhead } from '../../src/game/resetspot.ts';
const LEVELS = (process.env.LEVELS || 'moanaco').split(','), GAP = +(process.env.GAP || 30);
for (const lv of LEVELS) {
  L.setLevel(lv);
  const level = L.LEVEL, sub = level.subtrack, total = sub.totalDist;
  // the closest stretch further on (200 m+ round the lap) to each point of the road
  let best = null;
  for (let a = 0; a < total; a += 5) {
    const pa = L.onTrack(sub, a, 0, {});
    for (let b = 0; b < total; b += 5) {
      const ahead = ((b - a) % total + total) % total;
      if (ahead < 200 || ahead > total - 200) continue;
      const pb = L.onTrack(sub, b, 0, {}), gap = Math.hypot(pb.x - pa.x, pb.y - pa.y);
      if (gap < GAP && (!best || gap < best.gap)) best = { a, b, gap, ahead };
    }
  }
  if (!best) { console.log(`${lv}: no stretch further on within ${GAP} m`); continue; }
  const car = { x: 0, y: 0 };
  const put = (x, y) => { car.x = x; car.y = y; noteDriven(level, sub, car); };
  const start = L.onTrack(sub, (best.a - 120 + total) % total, 0, {});
  car.x = start.x; car.y = start.y; restartDriven(car, (best.a - 120 + total) % total, 0);
  for (let d = -120; d <= 0; d += 0.5) { const p = L.onTrack(sub, (best.a + d + total) % total, 0, {}); put(p.x, p.y); }
  const pa = L.onTrack(sub, best.a, 0, {}), pb = L.onTrack(sub, best.b, 0, {});
  for (let s = 0; s <= 1; s += 0.01) put(pa.x + (pb.x - pa.x) * s, pa.y + (pb.y - pa.y) * s);
  const out = [];
  let drove = 0;
  for (const mark of [0, 20, 50, 100, 150, 250]) {
    for (; drove < mark; drove += 0.5) { const p = L.onTrack(sub, (best.b + drove) % total, 0, {}); put(p.x, p.y); }
    const from = drivenFrom(level, sub, car._lastOn, car);
    const vsA = lapAhead(sub, best.a, from.dist);
    out.push(`${mark} m on B: reset to ${from.dist.toFixed(0)} (${vsA > 20 ? 'AHEAD, on B' : 'behind A - ok'}, ${vsA.toFixed(0)} m from A)`);
  }
  console.log(`${lv}: lap ${total.toFixed(0)} m; A ${best.a} m and B ${best.b} m (${best.ahead.toFixed(0)} m further on) lie ${best.gap.toFixed(1)} m apart\n  ${out.join('\n  ')}`);
}
