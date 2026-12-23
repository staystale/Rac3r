// soundcoverage.mjs - SOUND COVERAGE (CLAUDE.md sim rule 12): walks every thing a car can hit and
// every other game sound, and prints the gaps. The owner's rule: everything you can crash into or
// that should make a sound has one; sounds vary (a driving surface 2-3 variants, any other game
// sound at least 2, picked at random); menu sounds stay at exactly 1.
//   PART 1 KINDS: the universe of hit kinds = BarrierKind (world/types.ts) + the solid kinds
//     world/barriers.ts builds from props + the loose objects (cones/coneConsts.ts) + the test
//     grounds' lanes + every kind a sound table names. Per kind: the object's own sound (its
//     material's layer recordings, the tyre thud, an animal or bale call, a SILENT_FIX stand-in)
//     and how many recordings it can play. Every hit also plays the car's own crash (light /
//     medium / heavy by size): that is not counted here, it is the car's.
//   PART 2 SOUNDS: every other sound with the number of recordings it can play and how one is
//     picked.
// Usage: node tools/soundcoverage.mjs [--levels] [--strict]   (SOUNDVARIANTS=1 for ?soundvariants)
//   --levels walks every level too (about 6 minutes, heavy: the solid / barrier / loose kinds the
//            real levels hold); --strict exits 1 when there is a gap (default: report only).
import { readFileSync } from 'node:fs';
import { BIG_HIT_CHANCE } from '../src/physics/punctures.ts';
import { DEBRIS, OBJ_REST } from '../src/cones/coneConsts.ts';
import { CRASH_MATERIAL, MATERIAL_LAYER, SILENT_FIX } from '../src/crashmaterials.ts';
import { CRASH_TYRE, SOUND_LEVELS, crashKeysOf } from '../src/crashtable.ts';
import { FIX } from '../src/core/fixes.ts';
import { SFX_DEFS } from '../src/audiosfx.ts';
import { ALLEY_SPECS } from '../src/world/levels/testgrounds-alley.ts';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const manifest = JSON.parse(read('../assets/sound/manifest.json'));
const KIND_MIN = 2;
// the owner's variant minimums: a surface 2-3, any other game sound 2, a menu sound exactly 1
const SURFACE_MIN = 2, OTHER_MIN = 2, MENU_EXACT = 1;

// ---------------------------------------------------------------- part 1: the kinds universe
/** The kinds named in the source text of world/barriers.ts's solid builders. */
function solidKindsInCode() {
  const text = read('../src/world/barriers.ts');
  const from = text.indexOf('SOLID PROPS');
  const part = text.slice(from, text.indexOf('export function solidsFromProps'));
  const kinds = new Set();
  for (const match of part.matchAll(/case '([a-z]+)'|prop\.kind === '([a-z]+)'/g)) {
    kinds.add(match[1] ?? match[2]);
  }
  return kinds;
}

/** The kinds the real levels hold (slow): solids, barriers and loose objects of every level. */
async function levelKinds() {
  const lab = await import('../src/lab.ts');
  const found = new Set();
  const log = console.log;
  console.log = () => {};
  for (const level of lab.LEVELS) {
    try { lab.setLevel(level.id); } catch { continue; }
    for (const solid of lab.LEVEL.solids || []) found.add(solid.kind);
    for (const barrier of lab.LEVEL.barriers || []) found.add(barrier.kind);
    for (const cone of lab.LEVEL.cones || []) found.add(cone.kind || 'cone');
  }
  console.log = log;
  return found;
}

/** Every kind a car can hit, from every list the game keeps. */
async function kindUniverse(withLevels) {
  const types = read('../src/world/types.ts');
  const barrierKinds = [...(/export type BarrierKind = ([^;]*);/.exec(types)?.[1] ?? '')
    .matchAll(/'([a-z]+)'/g)].map((match) => match[1]);
  const alley = ALLEY_SPECS.flatMap((lane) => lane.kinds);
  const universe = new Set([...barrierKinds, ...solidKindsInCode(), ...Object.keys(DEBRIS),
    ...Object.keys(OBJ_REST), ...Object.keys(BIG_HIT_CHANCE), ...Object.keys(CRASH_MATERIAL),
    ...Object.keys(SILENT_FIX), ...alley]);
  if (withLevels) for (const kind of await levelKinds()) universe.add(kind);
  return universe;
}

// animals and bales call their own sfx rows (game/moresounds.ts playWorldHits): the hit thud and
// the animal's call (the call's recording is picked by the animal's own seed, not per hit)
const WORLD_HIT = { sheep: ['animal-hit', 'sheep'], cow: ['animal-hit', 'cow'],
  bale: ['bale-hit'] };

/** What a kind plays when a car hits it: the object's own sound, as a short description. */
function soundOfKind(kind) {
  const fix = SILENT_FIX[kind];
  const material = fix ? fix.material : CRASH_MATERIAL[kind];
  const parts = [];
  let variants = 0;
  if (kind in WORLD_HIT) {
    for (const id of WORLD_HIT[kind]) {
      parts.push('sfx ' + id + ' x' + SFX_DEFS[id].files.length);
      variants += SFX_DEFS[id].files.length;
    }
  }
  if (CRASH_TYRE.kinds.includes(kind) || SOUND_LEVELS.thudKinds.includes(kind)) {
    const thuds = crashKeysOf(CRASH_TYRE.key).length;
    parts.push('tyre thud x' + thuds);
    variants += thuds;
  }
  if (material && material !== 'none') {
    const spec = MATERIAL_LAYER[material];
    const count = spec.keys.length + (spec.rare ? 1 : 0);
    parts.push((fix ? 'stand-in ' : '') + 'layer ' + material + ' x' + count
      + (spec.plus ? ' (+' + spec.plus.join(',') + ' with it)' : ''));
    variants += count;
  }
  return { parts, variants };
}

/** Prints the kinds table and returns the number of gaps. */
function reportKinds(universe) {
  const rows = [...universe].sort().map((kind) => ({ kind, ...soundOfKind(kind) }));
  const none = rows.filter((row) => row.variants === 0);
  const thin = rows.filter((row) => row.variants > 0 && row.variants < KIND_MIN);
  console.log('PART 1: ' + rows.length + ' hit kinds');
  console.log('\nNO OWN SOUND (' + none.length + '): only the car\'s own crash plays, if anything');
  for (const row of none) console.log('  ' + row.kind + (row.kind in CRASH_MATERIAL
    ? '  [material ' + CRASH_MATERIAL[row.kind] + ']' : '  [not in CRASH_MATERIAL]'));
  console.log('\nONE RECORDING (' + thin.length + '): under the minimum of ' + KIND_MIN);
  for (const row of thin) console.log('  ' + row.kind + ': ' + row.parts.join(' + '));
  const fine = rows.filter((row) => row.variants >= KIND_MIN);
  console.log('\nOK (' + fine.length + '):');
  for (const row of fine) console.log('  ' + row.kind + ': ' + row.parts.join(' + '));
  return none.length + thin.length;
}

// ---------------------------------------------------------------- part 2: the other sounds
/** One sound: its name, group, recordings it can play, how one is picked. */
const sound = (name, group, variants, pick, note = '') => ({ name, group, variants, pick, note });

/** The sfx table's rows: recordings are the distinct files; menu rows are the menu group. */
function sfxRows() {
  return Object.entries(SFX_DEFS).map(([id, def]) => {
    const files = new Set(def.files).size;
    const isRandom = def.mode === 'one' && files > 1;
    const group = def.group === 'menu' ? 'menu' : 'other';
    const pick = isRandom ? 'random file' : def.mode === 'one' ? 'always the same' : def.mode;
    return sound('sfx ' + id, group, def.mode === 'one' ? files : 1, pick,
      def.rate ? 'random pitch ' + def.rate.join('-') : '');
  });
}

/** The ground loops: the sources each can mix (audiosurfaceset.ts makeSurfaceSets). */
function surfaceRows() {
  const road = manifest.roadfx;
  const gravelVar = road.variants.gravel.length, dirtVar = road.variants.dirt.length;
  const sandVar = road.variants.sand.length, grassVar = road.variants.grass.length;
  const snowVar = road.variants.snow.length;
  const mix = 'random crossfaded voices';
  // (?soundvariants: SOUNDVARIANTS=1 for this tool: the extra beds, rolls and ice bands)
  const extra = FIX.soundvariants ? road.variantsMore ?? {} : {};
  const more = (use) => (extra[use] ?? []).length;
  return [
    sound('ground gravel', 'surface', 1 + gravelVar + sandVar, mix),
    sound('ground dirt / salt', 'surface', 1 + dirtVar + sandVar, mix),
    sound('ground sand', 'surface', 1 + sandVar, mix),
    sound('ground grass / bush', 'surface', 1 + grassVar + sandVar, mix),
    sound('ground mud (loop)', 'surface', 1 + more('mudBed'), more('mudBed') ? mix
      : 'always the same loop',
      road.variants.mud.length + ' squelches at random'),
    sound('ground snow (3 speed bands)', 'surface', 1 + snowVar, mix, 'each band'),
    sound('ground ice (2 speed bands)', 'surface', 1 + (more('ice') ? 1 : 0),
      more('ice') ? mix : 'always the same', 'each band'),
    sound('ground tarmac / kerb roll', 'surface', 1 + more('roll'), more('roll') ? mix
      : 'always the same loop'),
    sound('stones on gravel (ping, thud)', 'surface', 2, 'random timing, ping or thud'),
    sound('kerb / bump thump (front, rear)', 'surface', Object.keys(road.bump).length,
      'by axle, not random'),
  ];
}

/** Everything else the manifest and the tables name. */
function otherRows() {
  const rows = [];
  for (const key of Object.keys(manifest.crash).filter((name) => !/-[BC]$/.test(name))) {
    const count = crashKeysOf(key).length;
    rows.push(sound('crash ' + key, 'other', count, count > 1 ? 'random file' : 'always the same',
      'pitch by size'));
  }
  for (const [material, spec] of Object.entries(MATERIAL_LAYER)) {
    const count = spec.keys.length + (spec.rare ? 1 : 0);
    rows.push(sound('crash layer ' + material, 'other', count,
      count > 1 ? 'random key' : count ? 'always the same' : 'SILENT'));
  }
  for (const key of Object.keys(manifest.rim)) {
    rows.push(sound('rim ' + key, 'other', 1, 'always the same'));
  }
  for (const key of Object.keys(manifest.roadfx.squeal)) {
    rows.push(sound('squeal ' + key, 'other', 1, 'always the same', 'crossfaded by slide kind'));
  }
  for (const key of Object.keys(manifest.roadfx.rain)) {
    rows.push(sound('rain ' + key, 'other', 1, 'always the same loop'));
  }
  for (const [key, files] of Object.entries(manifest.shots)) {
    rows.push(sound('engine shot ' + key, 'other', files.length,
      files.length > 1 ? 'random file' : 'always the same'));
  }
  rows.push(sound('turbo whistle', 'other', 1, 'always the same loop'));
  rows.push(sound('siren', 'other', 1, 'always the same loop'));
  for (const key of Object.keys(manifest.crowdwind)) {
    rows.push(sound(key + ' bed', 'other', 1, 'always the same loop'));
  }
  for (const key of Object.keys(manifest.tyreliquid)) {
    rows.push(sound('tyre / liquid ' + key, 'other', 1, 'always the same'));
  }
  return rows;
}

/** Whether a row is under its minimum (a menu sound must be exactly one). */
function isGap(row) {
  if (row.group === 'menu') return row.variants !== MENU_EXACT;
  return row.variants < (row.group === 'surface' ? SURFACE_MIN : OTHER_MIN);
}

/** Prints the sounds table and returns the number of gaps. */
function reportSounds() {
  const rows = [...surfaceRows(), ...sfxRows(), ...otherRows()];
  const gaps = rows.filter(isGap);
  const line = (row) => '  ' + row.name + ' [' + row.group + '] x' + row.variants + ', '
    + row.pick + (row.note ? ' (' + row.note + ')' : '');
  console.log('\nPART 2: ' + rows.length + ' sounds (engine families excluded)');
  console.log('\nUNDER THE MINIMUM (' + gaps.length + '): surface ' + SURFACE_MIN + ', other '
    + OTHER_MIN + ', menu exactly ' + MENU_EXACT);
  for (const row of gaps) console.log(line(row));
  console.log('\nOK (' + (rows.length - gaps.length) + '):');
  for (const row of rows.filter((one) => !isGap(one))) console.log(line(row));
  return gaps.length;
}

const universe = await kindUniverse(process.argv.includes('--levels'));
const kindGaps = reportKinds(universe);
const soundGaps = reportSounds();
console.log('\n' + kindGaps + ' kind gaps, ' + soundGaps + ' sound gaps');
process.exit(process.argv.includes('--strict') && kindGaps + soundGaps ? 1 : 0);
