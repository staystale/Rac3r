// spaceoutbake.mjs - WORKS OUT ONCE where the dressing that stands in other dressing goes
// (world/spaceout.ts) and writes src/world/spacedout.ts, which building a level reads
// (world/placespaced.ts). Run it after a change to any level's dressing.
// node tools/spaceoutbake.mjs         writes the table (the plain game's, and with every switch on)
// node tools/spaceoutbake.mjs check   the plain game's places against the table (in verify)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const mode = process.argv[2], file = new URL('../src/world/spacedout.ts', import.meta.url);

/** Every level's moves, 'x,y' to 'dx,dy' in cm, worked out from the dressing as it is laid. */
async function workOut() {
  // (emptied before the levels are built: they come as they are laid)
  const { SPACED } = await import('../src/world/spacedout.ts');
  const kept = { ...SPACED };
  for (const id of Object.keys(SPACED)) delete SPACED[id];
  const L = await import('../src/lab.ts');
  const { spaceOutDressing } = await import('../src/world/spaceout.ts');
  const { laneTest } = await import('../src/world/load.ts');
  const { addStageLevels } = await import('../src/stagegen.ts');
  const { placeKey } = await import('../src/world/placespaced.ts');
  const { inStandardFloor } = await import('../src/world/bounds.ts');
  addStageLevels();
  const found = {};
  for (const level of L.LEVELS) {
    if (level.endless || (level.gen && !level.fixed)) continue;
    L.buildLevel(level);
    const was = level.cones ?? [], sum = inStandardFloor(() => spaceOutDressing(level, laneTest(level)));
    if (sum.dropped) throw new Error(level.id + ': a stone with nowhere to go - give it room by hand');
    const moves = {};
    (level.cones ?? []).forEach((cone, at) => {
      if (cone.x === was[at].x && cone.y === was[at].y) return;
      moves[placeKey(was[at].x, was[at].y)] = Math.round((cone.x - was[at].x) * 100) + ',' + Math.round((cone.y - was[at].y) * 100);
    });
    if (Object.keys(moves).length) found[level.id] = moves;
  }
  return { found, kept };
}

/** The table's rows of a level's moves, 90 characters each. */
const rowsOf = (moves) => (Object.entries(moves).map(([from, move]) => from + ',' + move).join(';').match(/.{1,90}/g));

if (mode === 'raw') {
  process.stdout.write(JSON.stringify((await workOut()).found));
} else if (mode === 'check') {
  const { found, kept } = await workOut();
  let missing = 0, total = 0;
  for (const [id, moves] of Object.entries(found)) {
    const has = new Set((kept[id] ?? []).join('').split(';'));
    for (const [from, move] of Object.entries(moves)) { total++; if (!has.has(from + ',' + move)) missing++; }
  }
  console.log(missing ? `spaced dressing: ${missing} of ${total} places are not in the table - run node tools/spaceoutbake.mjs` : `spaced dressing: ${total} places, all in the table`);
  process.exit(missing ? 1 : 0);
} else {
  const switches = [...readFileSync(new URL('../src/core/fixes.ts', import.meta.url), 'utf8').matchAll(/atLoad\('(\w+)'\)/g)].map((hit) => hit[1].toUpperCase());
  const run = (env) => JSON.parse(execFileSync(process.execPath, [fileURLToPath(import.meta.url), 'raw'], { env: { ...process.env, ...env }, maxBuffer: 1e9, stdio: ['ignore', 'pipe', 'ignore'] }).toString().replace(/^[^{]*(?=\{)/s, ''));
  const all = run(Object.fromEntries(switches.map((name) => [name, '1']))), plain = run({});
  const merged = {};
  for (const id of [...new Set([...Object.keys(plain), ...Object.keys(all)])].sort()) merged[id] = { ...all[id], ...plain[id] };
  const lines = Object.entries(merged).map(([id, moves]) => `  '${id}': [\n${rowsOf(moves).map((row) => `    '${row}',`).join('\n')}\n  ],`);
  writeFileSync(file, `// world/spacedout.ts - WHERE THE SPACED-OUT DRESSING GOES, by level: written by\n// tools/spaceoutbake.mjs, read by world/placespaced.ts. Each entry: x,y and how far it moves, cm.\nexport const SPACED: Record<string, string[]> = {\n${lines.join('\n')}\n};\n`);
  const count = (table) => Object.values(table).reduce((sum, moves) => sum + Object.keys(moves).length, 0);
  console.log(`plain ${count(plain)}, every switch on ${count(all)}, table ${count(merged)} places on ${Object.keys(merged).length} levels`);
}
