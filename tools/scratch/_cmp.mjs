// _cmp.mjs: a level's makeup: props / cones by kind, subtrack flags, level fields (stage consistency audit)
import { pathToFileURL } from 'node:url';
const imp = (path) => import(pathToFileURL(process.cwd() + path).href);
const { addStageLevels } = await imp('/src/stagegen.ts'); addStageLevels();
const { setLevel } = await imp('/src/world/load.ts');
const world = await imp('/src/world/state.ts');
const { menuCatOf } = await imp('/src/world/levels/category.ts');
for (const id of process.argv.slice(2)) {
  setLevel(id); const lv = world.LEVEL, sub = lv.subtrack, km = (lv.stage ? lv.stage.finish : sub.totalDist) / 1000;
  const count = (list) => { const k = {}; for (const o of list || []) k[o.kind] = (k[o.kind] || 0) + 1; return Object.entries(k).sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n}:${c}`).join(' '); };
  console.log(`== ${id} (${lv.name}) ${km.toFixed(1)} km, ${(lv.props || []).length} props / ${km > 0 ? ((lv.props || []).length / km).toFixed(0) : 0} per km`);
  console.log(' category', menuCatOf(lv), '| base', lv.base && lv.base.id, '| sector surface', sub.sectors ? sub.sectors.map((s) => s.surface.id).join(',') : (sub.surfaces || '?'), '| width', sub.width);
  console.log(' sub: noLines', !!sub.noLines, 'laneDash', JSON.stringify(sub.laneDash), 'hidden', !!sub.hidden, 'curvedKerbs', (sub.curvedKerbs || []).length);
  console.log(' level: boards', (lv.boards || []).length, 'paint', (lv.paint || []).length, 'barriers', (lv.barriers || []).length, 'bushes', !!lv.bushes, 'snowy', !!lv.snowy, 'hour', lv.hour, 'climb', !!lv.climb, 'roadRiseAt', !!lv.roadRiseAt, 'roadside', !!lv.roadside, 'ghostDir', lv.ghostDir, 'firShare', lv.firShare);
  console.log(' props:', count(lv.props));
  console.log(' cones:', count(lv.cones));
}
