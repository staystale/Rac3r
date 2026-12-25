// _landframecheck.mjs - THE LAND FRAME (world/countryside.ts; ?flyfields): with the switch off, a
// hash of every countryside cell of five levels (the same script run on the code before gives the
// same line); with it on, the fields after a change of level are the fields before it: the leaving
// level's land moved, the arriving level given its frame, and the two joined at a line, compared
// box by box (zones, hedge squares, trees) both ways.
// node tools/scratch/_landframecheck.mjs hash [open] | match [open]    env: ROOT=<another src folder>
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const MODE = process.argv[2] || 'hash', isOpen = process.argv[3] === 'open';
globalThis.location = { search: '?story=1&storyhub=1&flylive=1' + (isOpen ? '&openedge=1' : '')
  + (MODE === 'match' ? '&flyfields=1' : '') };
const root = pathToFileURL(resolve(process.env.ROOT || 'src') + '/').href;
const { initWorld } = await import(root + 'world/load.ts');
const { addStageLevels } = await import(root + 'stagegen.ts');
const load = await import(root + 'world/load.ts');
const country = await import(root + 'world/countryside.ts');
const bounds = await import(root + 'world/bounds.ts');
const state = await import(root + "world/state.ts");
initWorld();
addStageLevels();
const NAMES = (process.env.LEVELS || 'storyhub,thruston,monza,yasmarina,lab').split(',');

/** Everything a cell draws, as plain rows; dx, dy are taken off its places. */
function rowsOf(cell, dx = 0, dy = 0) {
  const place = (one) => [one.x - dx, one.y - dy];
  return [...cell.zones, ...cell.band].map((zone) => ['zone', ...place(zone), zone.w, zone.h,
    zone.rot || 0, zone.surface.id, zone.art || ''])
    .concat(cell.bushes.map((bush) => ['bush', ...place(bush), bush.w, bush.h]))
    .concat(cell.trees.map((tree) => ['tree', ...place(tree), tree.s ?? 0, tree.seed ?? 0]));
}

/** The rows of every cell touching a box. */
function cellsIn(box, dx = 0, dy = 0) {
  const rows = [];
  country.eachCountryCell(box, (cell) => rows.push(...rowsOf(cell, dx, dy)));
  return rows;
}

const setTo = (name) => {
  load.setLevel(name);
  if (state.LEVEL.id !== name) throw new Error("no level " + name);
};

if (MODE === 'hash') {
  for (const name of NAMES) {
    setTo(name);
    const { FX0, FX1, FY0, FY1 } = bounds;
    const rows = cellsIn({ x0: FX0 - 1200, x1: FX1 + 1200, y0: FY0 - 1200, y1: FY1 + 1200 });
    const probes = [];
    for (let step = 0; step < 4000; step++) {
      const x = FX0 - 700 + ((step * 137.31) % (FX1 - FX0 + 1400));
      const y = FY0 - 700 + ((step * 271.77) % (FY1 - FY0 + 1400));
      const hit = country.countryCellAt(x, y);
      probes.push(hit ? [hit.x0, hit.y0, hit.x1, hit.y1] : null);
    }
    console.log(name, rows.length, 'pieces', createHash('sha1').update(JSON.stringify([rows, probes]))
      .digest('hex').slice(0, 16));
  }
} else {
  let bad = 0, compared = 0;
  /** Compares two lists of rows as sets, places to a tenth of a millimetre. */
  const compare = (label, first, second) => {
    const text = (row) => JSON.stringify(row.map((value) => (typeof value === 'number'
      ? Math.round(value * 1e4) / 1e4 + 0 : value)));
    const one = new Set(first.map(text)), two = new Set(second.map(text));
    const lost = [...one].filter((row) => !two.has(row)), extra = [...two].filter((row) => !one.has(row));
    compared += one.size;
    bad += lost.length + extra.length;
    console.log(`${label}: ${one.size} pieces, ${lost.length} lost, ${extra.length} extra`,
      lost[0] || '', extra[0] || '');
  };
  const HIGH = 330, WIDE = 330;
  for (const [from, to, way] of NAMES.slice(1).flatMap((name) => [[name, 'storyhub', 1],
    ['storyhub', name, -1]])) {
    setTo(from);
    const first = country.landNow(), spotX = 20;
    // (the place the picture layer takes over at: a screen past the floor's edge)
    const spotY = way > 0 ? bounds.FY0 - HIGH : bounds.FY1 + HIGH;
    const view = { x0: spotX - WIDE / 2, x1: spotX + WIDE / 2, y0: Math.min(spotY, spotY - way * 6 * HIGH),
      y1: Math.max(spotY, spotY - way * 6 * HIGH) };
    const before = cellsIn(view);
    const landX = -15;
    country.giveFrame(to, { seed: first.seed, offX: first.offX + spotX - landX,
      offY: first.offY - way * 8000 });
    setTo(to);
    const second = country.landNow();
    // 1. the leaving level's land, held and moved, over the new level
    const dx = landX - spotX, dy = way * 25000;
    const moved = country.movedLand(first, dx, dy);
    let after = null;
    country.withLand(moved, () => {
      after = cellsIn({ x0: view.x0 + dx, x1: view.x1 + dx, y0: view.y0 + dy, y1: view.y1 + dy }, dx, dy);
    });
    compare(`${from} -> ${to} across the swap`, before, after);
    // 2. the join: this side of the line the first land, the other side the second's own fields
    const near = way > 0 ? bounds.FY1 + 1.2 * HIGH : bounds.FY0 - 1.2 * HIGH;
    const secondLine = country.linesFrom(second, near, -way, 1)[0];
    const firstLine = country.linesFrom(first, spotY - way * 6 * HIGH, way, 12)
      .find((line) => line.isLane === secondLine.isLane);
    const joined = country.joinedLand(first, firstLine, second, secondLine, way);
    const shiftX = first.offX - second.offX, shiftY = secondLine.y - firstLine.y;
    const isPast = (row, line, clear) => (way > 0 ? row[2] < line - clear : row[2] > line + clear);
    const box = (y0, y1) => ({ x0: landX - WIDE / 2, x1: landX + WIDE / 2, y0: Math.min(y0, y1),
      y1: Math.max(y0, y1) });
    let whole = null;
    country.withLand(joined, () => {
      whole = cellsIn(box(secondLine.y - way * 300, secondLine.y + way * 600));
    });
    const own = cellsIn(box(secondLine.y - way * 300, secondLine.y - way * 1))
      .filter((row) => isPast(row, secondLine.y, 10));
    const old = [];
    country.withLand(country.movedLand(first, shiftX, shiftY), () => {
      old.push(...cellsIn(box(secondLine.y + way * 1, secondLine.y + way * 600)));
    });
    const has = (list) => new Set(list.map((row) => JSON.stringify(row.map((value) =>
      (typeof value === 'number' ? Math.round(value * 1e3) / 1e3 + 0 : value)))));
    const all = has(whole);
    const lostOwn = [...has(own)].filter((row) => !all.has(row));
    const lostOld = [...has(old.filter((row) => !isPast(row, secondLine.y, -10)))]
      .filter((row) => !all.has(row));
    compared += own.length + old.length;
    bad += lostOwn.length + lostOld.length;
    console.log(`  join at a ${firstLine.isLane ? 'lane' : 'hedge'} line: ${whole.length} pieces, of `
      + `the home side's ${own.length} lost ${lostOwn.length}, of the trip side's ${old.length} lost `
      + `${lostOld.length}`, lostOwn[0] || '', lostOld[0] || '');
  }
  console.log(`landframe match: ${compared} pieces compared, ${bad} wrong`);
  process.exitCode = bad ? 1 : 0;
}
