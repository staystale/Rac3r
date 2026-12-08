// the tankers' fuel and milk on the oil system (scratch, one-shot): the cover kinds 'fuel' and 'milk'
// beside 'oil' in wet.ts, wear.ts, oil.ts, the GPU field and the bridge covers, the AI's hazards
import { readFileSync, writeFileSync } from 'node:fs';

const edit = (file, fn) => writeFileSync(file, fn(readFileSync(file, 'utf8')));
const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error('missing: ' + from.slice(0, 80));
  return text.replace(from, to);
};

// wet.ts: the liquids' surfaces
edit('src/world/wet.ts', (s) => {
  const from = s.indexOf('// OIL (oil.ts; owner: about a third of the dry grip)');
  const to = s.indexOf('/**\n * Builds and caches a puddle surface');
  const block = `// LIQUIDS ON THE GROUND (oil.ts; owner: oil about a third of the dry grip; the tankers' fuel and milk
// - docs/specs/cargo.md, owner 12-07 "any fluid should work with our existing fluid systems" - are
// two more liquids on the same system, EST: diesel as slippery as oil, milk less so): the base's own
// tyre numbers, its grip x the liquid's, the tyre's longitudinal bite less, no water
const LIQUID_GRIP: Record<string, number> = { oil: 0.33, fuel: 0.3, milk: 0.55 };
const LIQUID_LABEL: Record<string, string> = { oil: 'OIL', fuel: 'FUEL', milk: 'MILK' };
const LIQUIDS = new Map<string, Map<Surface, Surface>>();

/**
 * Whether a cover id is a liquid spilled on the ground (oil, fuel, milk).
 * @param cover a wear cell's cover
 * @returns true for a liquid
 */
export const isLiquidCover = (cover: string | null | undefined): boolean =>
  cover === 'oil' || cover === 'fuel' || cover === 'milk';

/**
 * A liquid on a base: its share of the base's grip. Cached per liquid and base.
 * @param base the dry surface under the liquid
 * @param kind 'oil', 'fuel' or 'milk'
 * @returns the liquid's surface
 */
export function liquidSurface(base: Surface, kind: string): Surface {
  let byBase = LIQUIDS.get(kind);
  if (!byBase) LIQUIDS.set(kind, byBase = new Map<Surface, Surface>());
  const cached = byBase.get(base);
  if (cached) return cached;
  const liquid: Surface = {
    ...base, id: kind, under: base.id, label: LIQUID_LABEL[kind] + ' (' + base.label + ')',
    mu: base.mu * LIQUID_GRIP[kind], longK: (base.longK || 1) * 0.9, wetK: 0, gripWetK: 0,
  };
  byBase.set(base, liquid);
  return liquid;
}

/**
 * Oil on a base: a third of its grip. Cached per base.
 * @param base the dry surface under the oil
 * @returns the oil surface
 */
export const oilSurface = (base: Surface): Surface => liquidSurface(base, 'oil');

`;
  return s.slice(0, from) + block + s.slice(to);
});

// wear.ts
edit('src/world/wear.ts', (s) => {
  s = swap(s, "dampSurface, puddleSurface, oilSurface, cellDamp,",
    "dampSurface, puddleSurface, liquidSurface, isLiquidCover, cellDamp,");
  s = swap(s, "  if (cover === 'oil') return oilSurface(surfaceById(base));",
    "  if (isLiquidCover(cover)) return liquidSurface(surfaceById(base), cover!);");
  return swap(s, "  else if (cell.cover === 'oil') passOilCell(cell);",
    "  else if (isLiquidCover(cell.cover)) passOilCell(cell);");
});

// oil.ts: a kind on the cell
edit('src/world/oil.ts', (s) => {
  s = swap(s, 'import type { WearCell } from "./types.ts";',
    'import { isLiquidCover } from "./wet.ts";\nimport type { WearCell } from "./types.ts";');
  s = swap(s, ' * @param gen how many more times it can spread, + 1\n * @returns true when the cell is oil now\n */\nexport function spillOil(x: number, y: number, gen: number): boolean {\n  return oilCell(getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), true), gen);',
    ' * @param gen how many more times it can spread, + 1\n * @param kind the liquid: oil, or a tanker\'s fuel or milk (physics/cargo.ts)\n * @returns true when the cell is oil now\n */\nexport function spillOil(x: number, y: number, gen: number, kind = \'oil\'): boolean {\n  return oilCell(getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), true), gen, kind);');
  s = swap(s, ' * @param gen its generation\n * @returns true when the cell is oil now\n */\nfunction oilCell(cell: WearCell | null, gen: number): boolean {\n  if (!cell || cell.fixed || SOAKS.has(cell.base)) return false;\n  if (cell.cover === \'oil\') {',
    ' * @param gen its generation\n * @param kind the liquid (oil, fuel, milk)\n * @returns true when the cell is oil now\n */\nfunction oilCell(cell: WearCell | null, gen: number, kind = \'oil\'): boolean {\n  if (!cell || cell.fixed || SOAKS.has(cell.base)) return false;\n  if (isLiquidCover(cell.cover)) {');
  s = swap(s, "  cell.cover = 'oil';\n  cell.oilGen = gen;", "  cell.cover = kind;\n  cell.oilGen = gen;");
  s = swap(s, "  cell.current = 'oil';\n  wearDirty.push(cell);", "  cell.current = kind;\n  wearDirty.push(cell);");
  s = swap(s, "  spillOil(aheadX, aheadY, cell.oilGen! - 1);", "  spillOil(aheadX, aheadY, cell.oilGen! - 1, cell.cover!);");
  s = swap(s, "  oilCell(wet[Math.floor(Math.random() * wet.length)], cell.oilGen! - 1);", "  oilCell(wet[Math.floor(Math.random() * wet.length)], cell.oilGen! - 1, cell.cover!);");
  return swap(s, "    if (cell.cover !== 'oil' || wearMap.get(wearKey(cell.cx, cell.cy)) !== cell) {", "    if (!isLiquidCover(cell.cover) || wearMap.get(wearKey(cell.cx, cell.cy)) !== cell) {");
});

// the GPU field and the bridges' covers
edit('src/world/coverfield.ts', (s) => swap(s, "const GPU_COVERS = ['wet', 'ice', 'snow', 'packedSnow', 'oil', 'glass'];",
  "const GPU_COVERS = ['wet', 'ice', 'snow', 'packedSnow', 'oil', 'fuel', 'milk', 'glass'];"));
edit('src/ai/cornerLine.ts', (s) => swap(s, 'const HAZARD_COVERS = new Set(["oil", "glass"])', 'const HAZARD_COVERS = new Set(["oil", "fuel", "milk", "glass"])'));
edit('src/render/coverlooks.ts', (s) => swap(s, '// glass: pale specks GLASS_PX', `// a tanker's diesel (dark with a faint rainbow sheen) and its milk (white, thin): cargo.md
export const FUEL_LOOK = { body: [0.05, 0.04, 0.02], sheen: [0.34, 0.26, 0.10],
  rim: [0.40, 0.30, 0.12, 0.9], sheenShare: 0.8, alpha: 0.84, thickAlpha: 0.1 };
export const MILK_LOOK = { body: [0.92, 0.92, 0.89], sheen: [1.0, 1.0, 0.98],
  rim: [0.86, 0.86, 0.82, 0.8], sheenShare: 0.4, alpha: 0.6, thickAlpha: 0.14 };
// glass: pale specks GLASS_PX`));
edit('src/render/ground/deckcovers.ts', (s) => {
  s = swap(s, 'import { GLASS_LOOK, OIL_LOOK, WATER_LOOK } from "../coverlooks.ts";', 'import { FUEL_LOOK, GLASS_LOOK, MILK_LOOK, OIL_LOOK, WATER_LOOK } from "../coverlooks.ts";');
  return swap(s, "      view.ctx.fillStyle = cell.cover === 'oil'\n        ? squareColour(OIL_LOOK, rim, Math.max(sheen, streak))\n        : squareColour(WATER_LOOK, rim, sheen);",
    "      const liquid = cell.cover === 'oil' ? OIL_LOOK : cell.cover === 'fuel' ? FUEL_LOOK\n        : cell.cover === 'milk' ? MILK_LOOK : null;\n      view.ctx.fillStyle = liquid ? squareColour(liquid, rim, Math.max(sheen, streak))\n        : squareColour(WATER_LOOK, rim, sheen);");
});
edit('src/render/glfield.ts', (s) => {
  s = swap(s, 'import { GLASS_LOOK, OIL_LOOK, WATER_LOOK, glslList } from "./coverlooks.ts";', 'import { FUEL_LOOK, GLASS_LOOK, MILK_LOOK, OIL_LOOK, WATER_LOOK, glslList } from "./coverlooks.ts";');
  s = swap(s, 'const CRACK_CODE = 11, OIL_CODE = CRACK_CODE + CRACK_STEPS, GLASS_CODE = OIL_CODE + 1;', 'const CRACK_CODE = 11, OIL_CODE = CRACK_CODE + CRACK_STEPS, GLASS_CODE = OIL_CODE + 1;\n// a tanker\'s fuel (kind 7) and milk (kind 8), drawn as the oil is (render/coverlooks.ts)\nconst FUEL_CODE = GLASS_CODE + 1, MILK_CODE = FUEL_CODE + 1;');
  s = swap(s, '    if (code == ${GLASS_CODE}) return 6;', '    if (code == ${GLASS_CODE}) return 6;\n    if (code == ${FUEL_CODE}) return 7;\n    if (code == ${MILK_CODE}) return 8;');
  s = swap(s, "  if (cover === 'oil') return OIL_CODE;", "  if (cover === 'oil') return OIL_CODE;\n  if (cover === 'fuel') return FUEL_CODE;\n  if (cover === 'milk') return MILK_CODE;");
  const look = (kind, name) => `  if (kind == ${kind}) {
    float streak = fract(float(square.x + square.y) * 0.027) < 0.1 ? 1.0 : 0.0;
    return rim ? vec4(\${glslList(${name}.rim)})
      : vec4(mix(vec3(\${glslList(${name}.body)}), vec3(\${glslList(${name}.sheen)}),
        max(sheen, streak) * \${glslList([${name}.sheenShare])}),
        \${glslList([${name}.alpha])} + \${glslList([${name}.thickAlpha])} * thick);
  }
`;
  return swap(s, '  if (kind == 1) {\n    return rim ? vec4(${glslList(WATER_LOOK.rim)})', look(7, 'FUEL_LOOK') + look(8, 'MILK_LOOK') + '  if (kind == 1) {\n    return rim ? vec4(${glslList(WATER_LOOK.rim)})');
});
console.log('ok');
