// n61-landcheck.mjs - THE LAND THE FLY CROSSES (?flyworld), in node: a level's countryside laid
// where it is and laid 25 km away must be the same land (fields, hedges, trees, what they are and
// how their own marks are dealt); and the shares of each ground by the distance from the floor.
// node tools/scratch/n61-landcheck.mjs level ...
for (const name of ['flyworld', 'flyhand', 'flylook', 'openedge', 'flywarm', 'flyjoin', 'flysharp',
  'flyfields', 'flylive', 'storyhub', 'story', 'allblend']) process.env[name.toUpperCase()] = '1';
const { setLevel } = await import('../../src/world/load.ts');
const country = await import('../../src/world/countryside.ts');
const { FIX } = await import('../../src/core/fixes.ts');
console.log('flyworld', FIX.flyworld);

/** Every cell of a land in a box, as words that do not hang on where it is laid. */
function words(land, box, moveX, moveY) {
  const out = [];
  country.withLand(land, () => country.eachCountryCell(box, (cell) => {
    // (the floor's own ground carried on past its edge is laid at the level only)
    if (!cell.zones.length) return;
    const near = (value) => Math.round(value * 100) / 100;
    const spot = (one) => `${near(one.x - moveX)},${near(one.y - moveY)}`;
    out.push([...cell.zones.map((zone) => `${zone.surface.id} ${zone.art} ${spot(zone)}`),
      ...cell.bushes.map((bush) => `${bush.art} ${bush.field} ${spot(bush)}`),
      ...cell.trees.map((tree) => `${tree.kind} ${tree.seed} ${tree.climate} ${tree.firShare} ${
        tree.pal} ${spot(tree)}`),
      `${near(cell.land.offX + moveX)} ${near(cell.land.offY + moveY)} ${near(cell.land.crops)}`]
      .join('|'));
  }));
  return out.sort();
}
for (const id of process.argv.slice(2)) {
  setLevel(id);
  const land = country.landNow(), { x0: FX0, x1: FX1, y0: FY0 } = land.floor;
  const far = { x: 1234.5, y: -25000 };
  const moved = country.movedLand(land, far.x, far.y);
  const box = { x0: FX0, x1: FX1, y0: FY0 - 1800, y1: FY0 - 40 };
  const here = words(land, box, 0, 0);
  const there = words(moved, { x0: box.x0 + far.x, x1: box.x1 + far.x, y0: box.y0 + far.y,
    y1: box.y1 + far.y }, far.x, far.y);
  const other = here.filter((one, index) => one !== there[index]).length;
  console.log(`${id}: farmland from ${country.farmlandFrom(land)} m, ${here.length} cells, ${
    other} differ when moved`);
  for (let out = 0; out < 1600; out += 200) {
    const areas = {}, trees = {};
    let all = 0;
    country.eachCountryCell({ x0: FX0 - 4000, x1: FX1 + 4000, y0: FY0 - out - 200, y1: FY0 - out },
      (cell) => {
        for (const zone of cell.zones) {
          if (zone.art === 'hedgerow' || Math.abs(FY0 - out - 100 - zone.y) > 100) continue;
          if (zone.x < FX0 || zone.x > FX1) continue;
          const kind = zone.art ?? zone.surface.id, area = zone.w * zone.h;
          areas[kind] = (areas[kind] ?? 0) + area;
          all += area;
        }
        for (const tree of cell.trees) trees[tree.climate] = (trees[tree.climate] ?? 0) + 1;
      });
    console.log(`  ${String(out).padStart(4)}-${out + 200} m: ${Object.entries(areas).sort(
      (one, two) => two[1] - one[1]).map(([kind, area]) => `${kind} ${Math.round(area / all * 100)}`)
      .join(' ')}  trees ${JSON.stringify(trees)}`);
  }
}
