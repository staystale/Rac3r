// overlapcheck.mjs - TRACK DRESSING STANDING IN OTHER DRESSING, on every level: two loose objects of
// different kinds (bales in a tyre wall), and a loose object inside a solid (a cone in a hut), by
// their own sizes, and strung tape through a bend board or a tyre stack, more than OVER_M into each other. A stack's own row is one kind and not told.
// node tools/overlapcheck.mjs [level]   LIST=1: every pair
import * as L from '../src/lab.ts';
import { createCones } from '../src/cones.ts';

const OVER_M = 0.25, only = process.argv[2];
let total = 0;
for (const { id, endless } of L.LEVELS) {
  if ((only && id !== only) || endless) continue;
  L.setLevel(id);
  const cones = createCones(), found = [];
  const loose = (cones.list ?? cones.objs ?? cones.objects ?? []).filter((obj) => !obj.gone);
  const cells = new Map(), keyOf = (x, y) => Math.floor(x / 4) + ',' + Math.floor(y / 4);
  loose.forEach((obj, at) => { const key = keyOf(obj.x, obj.y); (cells.get(key) ?? cells.set(key, []).get(key)).push(at); });
  loose.forEach((obj, at) => {
    for (let dx = -4; dx <= 4; dx += 4) for (let dy = -4; dy <= 4; dy += 4) {
      for (const other of cells.get(keyOf(obj.x + dx, obj.y + dy)) ?? []) {
        const mate = loose[other];
        if (other <= at || mate.kind === obj.kind) continue;
        const over = (obj.r ?? 0.3) + (mate.r ?? 0.3) - Math.hypot(obj.x - mate.x, obj.y - mate.y);
        if (over > OVER_M) found.push([[obj.kind, mate.kind].sort().join(' + '), obj.x, obj.y, over]);
      }
    }
    for (const box of L.LEVEL.solids ?? []) {
      const gapX = obj.x - box.x, gapY = obj.y - box.y, cos = Math.cos(box.rot || 0), sin = Math.sin(box.rot || 0);
      const alongX = Math.abs(gapX * cos + gapY * sin) - box.w / 2, alongY = Math.abs(-gapX * sin + gapY * cos) - box.h / 2;
      const over = (obj.r ?? 0.3) - Math.max(alongX, alongY);
      if (over > OVER_M && Math.max(alongX, alongY) < 0) found.push([obj.kind + ' in ' + box.kind, obj.x, obj.y, over]);
    }
  });
  const posts = loose.filter((obj) => obj.kind === 'tapepost');
  for (let i = 1; i < posts.length; i++) {
    const from = posts[i - 1], till = posts[i];
    if (from.tape !== till.tape || till.idx !== from.idx + 1) continue;
    const runX = till.x - from.x, runY = till.y - from.y, lenSq = runX * runX + runY * runY || 1;
    for (const obj of loose) if (obj.kind === 'chevron' || obj.kind === 'tyrestack') {
      const along = Math.max(0, Math.min(1, ((obj.x - from.x) * runX + (obj.y - from.y) * runY) / lenSq));
      const over = obj.r - Math.hypot(obj.x - from.x - along * runX, obj.y - from.y - along * runY);
      if (over > OVER_M) found.push(['tape through ' + obj.kind, obj.x, obj.y, over]);
    }
  }
  if (!found.length) continue;
  total += found.length;
  const sums = {};
  for (const [name] of found) sums[name] = (sums[name] || 0) + 1;
  console.log(id + ': ' + Object.entries(sums).map(([name, count]) => count + ' ' + name).join(', '));
  if (process.env.LIST) for (const [name, x, y, over] of found) console.log('   ', name, x.toFixed(1), y.toFixed(1), 'by', over.toFixed(2));
}
console.log(total ? total + ' overlaps' : 'ALL CLEAR');
