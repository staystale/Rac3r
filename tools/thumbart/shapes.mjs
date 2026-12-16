// tools/thumbart/shapes.mjs - THE TRACK-SHAPE MINI LINES (menu/trackshape.ts): every level's
// centre line (its subtrack, a point-to-point stage's start-to-finish part only) simplified to a
// few points, scaled so the longer side is SPAN, written to assets/thumbs/art/shapes.json:
// { levelId: { open: 1 (a stage: not a loop), pts: [x, y, x, y, ...], w, h } }, or { free: 1 } for a
// FREE ROAM level (no lap, or a road that is hidden: the Dakar stages, the test grounds): the menu
// draws arrows pointing every way instead of a line. Endless roads get neither.
// Generated: run it when a level is added or its road changes.
//   node tools/thumbart/shapes.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// every switch on (src/core/fixes.ts atLoad names, as thumbcheck does): the levels behind a switch
// are listed too (the test links show them)
const FIXES = fs.readFileSync(new URL('../../src/core/fixes.ts', import.meta.url), 'utf8');
for (const [, name] of FIXES.matchAll(/^\s+([a-z0-9]+): atLoad\('/gm)) {
  process.env[name.toUpperCase()] = '1';
}
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
const { dakarStageLevels, DAKAR_STAGES_456 } = await import('../../src/dakar.ts');
const { buildLevel } = await import('../../src/world/load.ts');
const { lapOf } = await import('../../src/world/levels/category.ts');

addStageLevels();
const OUT = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'),
  'assets', 'thumbs', 'art', 'shapes.json');
// the longer side's units (whole numbers: the file stays small)
const SPAN = 100;
// the simplification's tolerance, as a share of the longer side
const TOLERANCE = 0.012;

/**
 * Douglas-Peucker: the points that keep the line within a tolerance.
 * @param points [[x, y], ...]
 * @param tolerance the largest distance a dropped point may lie from the line, units
 * @returns the kept points
 */
function simplify(points, tolerance) {
  const [x0, y0] = points[0], [x1, y1] = points[points.length - 1];
  const length = Math.hypot(x1 - x0, y1 - y0) || 1;
  let far = 0, farAt = -1;
  for (let i = 1; i < points.length - 1; i++) {
    const dist = Math.abs((x1 - x0) * (y0 - points[i][1]) - (x0 - points[i][0]) * (y1 - y0))
      / length;
    if (dist > far) { far = dist; farAt = i; }
  }
  if (far <= tolerance) return [points[0], points[points.length - 1]];
  const left = simplify(points.slice(0, farAt + 1), tolerance);
  return [...left.slice(0, -1), ...simplify(points.slice(farAt), tolerance)];
}

/**
 * A closed loop simplified: split at the point farthest from the start (a loop's two ends are the
 * same point, which has no line to measure from), each half simplified, closed again.
 * @param points [[x, y], ...] the loop
 * @returns the kept points, the first one again at the end
 */
function simplifyLoop(points) {
  let farAt = 1, farDist = 0;
  points.forEach(([x, y], i) => {
    const dist = Math.hypot(x - points[0][0], y - points[0][1]);
    if (dist > farDist) { farDist = dist; farAt = i; }
  });
  const there = simplify(points.slice(0, farAt + 1), TOLERANCE * SPAN);
  const back = simplify([...points.slice(farAt), points[0]], TOLERANCE * SPAN);
  return [...there.slice(0, -1), ...back];
}

/**
 * One level's shape, or null when it has no road line.
 * @param level the level
 * @returns the shape record
 */
function shapeOf(level) {
  buildLevel(level);
  const sub = level.subtrack;
  if (!sub || !sub.pts || sub.pts.length < 8 || lapOf(level) <= 0 || sub.hidden) {
    return { free: 1 };
  }
  const isStage = !!level.stage;
  const road = isStage ? sub.pts.filter((point) => point.dist <= level.stage.finish) : sub.pts;
  if (road.length < 4) return null;
  const xs = road.map((point) => point.x), ys = road.map((point) => point.y);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const scale = SPAN / (Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY) || 1);
  const scaled = road.map((point) => [(point.x - minX) * scale, (point.y - minY) * scale]);
  const kept = isStage ? simplify(scaled, TOLERANCE * SPAN) : simplifyLoop(scaled);
  const flat = kept.flatMap(([x, y]) => [Math.round(x), Math.round(y)]);
  const shape = { pts: flat, w: Math.round(Math.max(...kept.map((p) => p[0]))),
    h: Math.round(Math.max(...kept.map((p) => p[1]))) };
  return isStage ? { open: 1, ...shape } : shape;
}

const all = [...LEVELS, ...dakarStageLevels(DAKAR_STAGES_456)
  .filter((stage) => !LEVELS.some((level) => level.id === stage.id))];
const shapes = {};
for (const level of all) {
  if (level.endless || (level.gen && !level.fixed)) continue;
  const shape = shapeOf(level);
  if (shape) shapes[level.id] = shape;
}
fs.writeFileSync(OUT, JSON.stringify(shapes) + '\n');
const bytes = fs.statSync(OUT).size;
const missing = all.filter((level) => !shapes[level.id]).map((level) => level.id);
const free = Object.keys(shapes).filter((id) => shapes[id].free);
console.log(`shapes: ${Object.keys(shapes).length} levels, ${bytes} bytes; none for: `
  + missing.join(' ') + '\nFREE ROAM (arrows): ' + free.join(' '));
