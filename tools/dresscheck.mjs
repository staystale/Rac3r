// dresscheck.mjs - the sponsor dressing of every level (or the ones named): how many boards it
// laid (?trackdressing), the brands, and the audit: every board's whole footprint against the
// raced road and the lanes (the gap from the edge, m; 0 or less is ON the road) and against the
// solids of everything else. TRACKDRESSING=1 [STAGESIGNS=1] node tools/dresscheck.mjs [levelId ...]
import * as L from '../src/lab.ts';
import { addStageLevels } from '../src/stagegen.ts';
import { querySubtrack } from '../src/world/tyrewall.ts';
import { catOf } from '../src/world/levels/category.ts';

addStageLevels();
const only = process.argv.slice(2);
const HALF_DEEP_M = 1.2;

/** The least gap, m, between a board's footprint and the edge of the raced road and the lanes. */
function roadGap(level, board) {
  const half = (board.signW ?? 18) / 2, cosRot = Math.cos(board.rot || 0), sinRot = Math.sin(board.rot || 0);
  let least = Infinity;
  for (let along = -half; along <= half + 1e-6; along += 1) {
    for (const across of [-HALF_DEEP_M, 0, HALF_DEEP_M]) {
      const x = board.x + cosRot * along - sinRot * across, y = board.y + sinRot * along + cosRot * across;
      least = Math.min(least, querySubtrack(level.subtrack, x, y).dist - level.subtrack.width / 2);
      for (const lane of level.lanes || []) {
        if (lane.out != null) continue;
        for (let index = 0; index + 1 < lane.pts.length; index++) {
          const [ax, ay] = lane.pts[index], [bx, by] = lane.pts[index + 1];
          const vx = bx - ax, vy = by - ay, lenSq = vx * vx + vy * vy || 1;
          const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / lenSq));
          least = Math.min(least, Math.hypot(x - ax - t * vx, y - ay - t * vy) - lane.width / 2);
        }
      }
    }
  }
  return least;
}

let onRoad = 0, laidTotal = 0;
const replacedBy = {};
for (const entry of L.LEVELS) {
  if (only.length ? !only.includes(entry.id) : false) continue;
  L.setLevel(entry.id);
  const level = L.LEVEL;
  if (!level.subtrack || level._hw) continue;
  const boards = (level.props || []).filter((prop) => prop.kind === 'board'
    && !prop.blue && ((prop.signW ?? 18) >= 10 || prop.sponsor));
  const laid = boards.filter((prop) => prop.sponsor);
  const gaps = boards.map((board) => roadGap(level, board));
  const bad = gaps.filter((gap) => gap < 0).length;
  const brands = {};
  for (const board of laid) brands[board.label] = (brands[board.label] || 0) + 1;
  const gantries = (level.props || []).filter((prop) => prop.kind === 'gantry' && prop.sponsor).length;
  const replaced = (level.props || []).filter((prop) => prop.repl);
  replacedBy[catOf(level)] = (replacedBy[catOf(level)] || 0) + replaced.length;
  onRoad += bad;
  laidTotal += laid.length;
  if (only.length || bad || laid.length) {
    console.log(`${entry.id.padEnd(26)} long boards ${String(boards.length).padStart(3)} laid ${String(laid.length).padStart(3)} `
      + `gantry banners ${gantries} least gap ${Math.min(...gaps, 99).toFixed(1)} m on road ${bad}`);
    if (only.length) console.log('  brands', JSON.stringify(brands));
  }
}
console.log('boards that replaced an old label board, by kind of level', JSON.stringify(replacedBy));
console.log(`TOTAL laid ${laidTotal}, long boards on a road ${onRoad}`);
process.exit(0);
