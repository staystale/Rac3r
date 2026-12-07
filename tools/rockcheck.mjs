// rockcheck.mjs - THE LITTLE ROCKS MOVE (?looserocks, world/looserocks.ts): per level, the static
// 'rock' props up to SMALL_ROCK_S m across (it must be 0 with the switch on: every one a loose stone)
// and the loose stones. LOOSEROCKS=1 node tools/rockcheck.mjs [level ...]
import { pathToFileURL } from 'node:url';
const imp = (path) => import(pathToFileURL(process.cwd() + path).href);
const { addStageLevels } = await imp('/src/stagegen.ts'); addStageLevels();
const { LEVELS } = await imp('/src/world/levels/index.ts');
const { setLevel } = await imp('/src/world/load.ts');
const { SMALL_ROCK_S } = await imp('/src/world/looserocks.ts');
const world = await imp('/src/world/state.ts');
const only = process.argv.slice(2);
let small = 0, loose = 0, levels = 0;
const rows = [];
for (const entry of LEVELS) {
  if (only.length && !only.includes(entry.id)) continue;
  try { setLevel(entry.id); } catch (err) { continue; }
  levels++;
  const lv = world.LEVEL;
  const left = (lv.props || []).filter((p) => p.kind === 'rock' && (p.s || 1) <= SMALL_ROCK_S).length;
  const stones = (lv.cones || []).filter((c) => /^stone/.test(c.kind)).length;
  const big = (lv.props || []).filter((p) => p.kind === 'rock' && (p.s || 1) > SMALL_ROCK_S).length;
  small += left; loose += stones;
  if (left || stones) rows.push(`${entry.id}: small static ${left}, loose stones ${stones}, big solid ${big}`);
}
console.log(rows.join('\n'));
console.log(`rockcheck (small = up to ${SMALL_ROCK_S} m): ${levels} levels, small static rocks ${small}, loose stones ${loose}`);
process.exitCode = process.env.LOOSEROCKS && small ? 1 : 0;
