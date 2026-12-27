// topthreecheck.mjs - which finishes light and count a trophy, with ?topthree off and on: places 1,
// 2, 3, 4, 8, a DNF (0) and a diamond over an 8th, through story/trophyplace.ts (the one test the
// cabinet, the room and ACCOLADES read). node tools/topthreecheck.mjs
import { spawnSync } from 'node:child_process';
if (process.argv[2] !== 'run') {
  let bad = 0;
  for (const flag of ['0', '1']) {
    const out = spawnSync(process.execPath, [new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), 'run'],
      { env: { ...process.env, TOPTHREE: flag, TROPHYSET: '1', STORYEVENTS: '1' }, encoding: 'utf8' });
    process.stdout.write('topthree=' + flag + '\n' + out.stdout + out.stderr);
    bad += out.status ? 1 : 0;
  }
  process.exit(bad ? 1 : 0);
}
const place = await import('../src/story/trophyplace.ts');
const { diamondKeyOf } = await import('../src/story/diamond.ts');
const on = process.env.TOPTHREE === '1';
const event = place.trophyEvents()[0];
const saveWith = (top, diamond) => ({ events: { [event.id]: { season: 1, paid: true, dealt: 30,
  places: event.venues.map(() => top), pts: event.venues.map(() => 1), best: event.venues.map(() => top),
  bonus: true, rv: Array.from({ length: event.rivals }, (unused, slot) => (slot < top - 1 ? 999 : 0)),
  top, last: top } }, diamonds: diamond ? [diamondKeyOf(event)] : [] });
const cases = [[1, false], [2, false], [3, false], [4, false], [8, false], [0, false], [8, true]];
let failed = 0;
for (const [top, diamond] of cases) {
  const save = top ? saveWith(top, diamond) : { events: {}, diamonds: diamond ? [diamondKeyOf(event)] : [] };
  const best = place.bestPlaceOf(save, event), earned = place.earnedPlace(best);
  const lit = earned > 0 || diamond, counted = earned > 0;
  const want = on ? { lit: top >= 1 && top <= 3 || diamond, counted: top >= 1 && top <= 3 }
    : { lit: top > 0 || diamond, counted: top > 0 };
  const ok = lit === want.lit && counted === want.counted && best === (top > 0 ? Math.min(top, best || top) : 0);
  if (!ok) failed++;
  console.log((top ? 'P' + top : 'DNF/none') + (diamond ? ' + diamond' : ''), '| best shown', best || '-', '| lit', lit, '| counted', counted, ok ? '' : '| WRONG');
}
process.exit(failed ? 1 : 0);
