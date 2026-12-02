// _carprice.mjs - ?upgradeprice by each car's value (upgradeprice.ts, carvalues.ts) against the old
// class tiers (tools/scratch/_upgradeprice-old.ts, the round279 copy): per roster car its used value,
// its parts note, the multiplier old -> new and its ENGINE step to level 8, old -> new. Every car's
// switch on (ALLCARS=1 sets them); ROADVERSIONS=1 for the road versions' values.
// node tools/scratch/_carprice.mjs [--md]
if (process.env.ALLCARS) {
  const src = (await import('node:fs')).readFileSync(new URL('../../src/core/fixes.ts', import.meta.url), 'utf8');
  for (const m of src.matchAll(/atLoad\('([a-z0-9]+)'\)/g)) if (!['roadversions'].includes(m[1])) process.env[m[1].toUpperCase()] ??= '1';
}
const { ROSTER } = await import('../../src/cars.ts');
const NEW = await import('../../src/upgradeprice.ts');
const OLD = await import('./_upgradeprice-old.ts');
const { CAR_VALUES, ROAD_VALUES } = await import('../../src/carvalues.ts');
const { isRoadVersion } = await import('../../src/roadversions.ts');
const md = process.argv.includes('--md');
const rows = [];
for (const row of ROSTER) {
  const id = row.id, value = (isRoadVersion(id) ? ROAD_VALUES[id] : undefined) ?? CAR_VALUES[id];
  const o = OLD.priceTier(id), n = NEW.priceTier(id);
  rows.push({ id, used: value ? value.used : null, parts: value?.parts ?? '', old: `${o.name} x${o.scale}`, oldK: o.scale, newK: n.scale,
    oldE8: OLD.stepPrice(id, 'engine', 8), newE8: NEW.stepPrice(id, 'engine', 8) });
}
rows.sort((a, b) => (a.used ?? 0) - (b.used ?? 0));
const gbp = (v) => (v == null ? '-' : '£' + v.toLocaleString('en-GB'));
if (md) console.log('| id | used | parts | old tier | new x | ENGINE to 8, old -> new |\n|---|---|---|---|---|---|');
for (const r of rows) console.log(md ? `| ${r.id} | ${gbp(r.used)} | ${r.parts} | ${r.old} | x${r.newK.toFixed(2)} | ${gbp(r.oldE8)} -> ${gbp(r.newE8)} |`
  : `${r.id.padEnd(18)} ${gbp(r.used).padStart(12)} ${r.parts.padEnd(6)} old ${r.old.padEnd(18)} new x${r.newK.toFixed(2)}  E8 ${gbp(r.oldE8)} -> ${gbp(r.newE8)}`);
const missing = rows.filter((r) => r.used == null).map((r) => r.id);
console.log(`${rows.length} cars; no value: ${missing.join(', ') || 'none'}`);
