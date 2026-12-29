// homesoundcheck.mjs - checks the home sounds' picker without a browser (src/audiohomeplan.ts and
// assets/sound/home/homes.json): never the same take twice running, gaps in range, one dog bark
// at a time, the owl rare at the caravan and every night at the castle, no birdsong before the
// detached house, bed clips cross-fading two at most with equal power over 4 to 8 s, every file
// of the table present. Exit 1 on a failure.   node tools/homesoundcheck.mjs
import { existsSync, readFileSync } from 'node:fs';
import { freshBed, freshKind, clipGain, nightShare, periodsWanted, pickTake, scheduleNext,
  stepBed, filesOfSet } from '../src/audiohomeplan.ts';

const ROOT = new URL('../assets/sound/', import.meta.url);
const data = JSON.parse(readFileSync(new URL('home/homes.json', ROOT), 'utf8'));
let state = 12345;
const rand = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
const fails = [];
const check = (ok, text) => { if (!ok) fails.push(text); };
const NIGHT_S = 8 * 3600;

// every file named exists
for (const home of Object.values(data.homes)) for (const set of [home.day, home.night]) {
  for (const file of filesOfSet(data, set)) check(existsSync(new URL(file, ROOT)), `missing ${file}`);
}

/**
 * Plays a kind for a while and returns the plays.
 * @param {string} home the home
 * @param {string} when day or night
 * @param {string} kind the kind
 * @param {number} seconds how long
 * @returns {{at: number, take: string, quick: boolean}[]} the plays
 */
function play(home, when, kind, seconds) {
  const row = data.homes[home][when].shots[kind], rules = data.kinds[kind], plays = [];
  const kindState = freshKind(row, 0, rand);
  for (let nowS = kindState.nextAtS; nowS < seconds;) {
    const quick = kindState.quick;
    plays.push({ at: nowS, take: pickTake(rules, kindState, rand), quick });
    scheduleNext(row, rules, data, kindState, nowS, rand);
    nowS = kindState.nextAtS;
  }
  return plays;
}

const report = [];
for (const [home, sets] of Object.entries(data.homes)) for (const when of ['day', 'night']) {
  for (const [kind, row] of Object.entries(sets[when].shots)) {
    const plays = play(home, when, kind, NIGHT_S);
    const gaps = plays.slice(1).map((one, i) => one.at - plays[i].at);
    plays.slice(1).forEach((one, i) => {
      const was = plays[i];
      check(one.take !== was.take, `${home} ${when} ${kind}: ${one.take} twice running`);
    });
    const lo = Math.min(...gaps), hi = Math.max(...gaps);
    const rules = data.kinds[kind];
    const inRange = gaps.every((gap) => (gap >= row.gap[0] - 1e-6 && gap <= row.gap[1] + 1e-6)
      || (gap >= data.clusterGapS[0] - 1e-6 && gap <= data.clusterGapS[1] + 1e-6));
    check(inRange, `${home} ${when} ${kind}: a gap outside its range (${lo.toFixed(1)}..${hi.toFixed(1)})`);
    if (kind === 'dog') {
      check(rules.cluster === 0 && lo >= 40 - 1e-6, `${home} ${when} dog: bark closer than 40 s (${lo.toFixed(1)})`);
    }
    report.push(`${home} ${when} ${kind}: ${plays.length} plays in 8 h, gaps ${lo.toFixed(0)}-${hi.toFixed(0)} s`);
  }
}

// the owl: rare at the caravan (mean gap 200 s or more), every night at the castle (never 140 s
// without one)
const caravanOwl = play('caravan', 'night', 'owlA', NIGHT_S);
check(data.homes.caravan.night.shots.owlA.gap[0] >= 200, 'caravan owl gap under 200 s');
check(caravanOwl.length > 0, 'caravan owl never plays');
const castleOwl = play('carstle', 'night', 'owlB', NIGHT_S);
const castleGaps = castleOwl.slice(1).map((one, i) => one.at - castleOwl[i].at);
check(castleOwl.length >= 100 && Math.max(...castleGaps) <= 140 + 1e-6, 'castle owl not every night');
check(!data.homes.carstle.day.shots.owlB, 'castle owl by day');

// no birdsong before the detached house: the song only at the mansion, the chirp (an odd far one)
// from the caravan and a little at the semi, none at the castle
for (const home of ['caravan', 'flat', 'terrace', 'semi', 'detached']) {
  for (const when of ['day', 'night']) check(!data.homes[home][when].shots.song, `${home} has song`);
}
check(!!data.homes.mansion.day.shots.song, 'no song at the mansion');
check(!data.homes.mansion.night.shots.song, 'song at night');

// the beds: two clips at most, equal power, 4 to 8 s fades
const caps = [];
for (const [name, clips] of Object.entries(data.pools)) {
  if (clips.length < 2) continue;
  const bed = freshBed(clips.length, 0, rand);
  let maxClips = 0, worst = 0, lastStart = null;
  const fades = [];
  for (let nowS = 0; nowS < 3600; nowS += 0.1) {
    stepBed(bed, clips.length, nowS, rand);
    if (bed.incoming >= 0 && lastStart !== bed.startS) { lastStart = bed.startS; fades.push(bed.durS); }
    let sum = 0, playing = 0;
    for (let c = 0; c < clips.length; c++) {
      const gain = clipGain(bed, c, nowS);
      sum += gain * gain;
      if (gain > 0.002) playing++;
    }
    maxClips = Math.max(maxClips, playing);
    worst = Math.max(worst, Math.abs(sum - 1));
  }
  check(maxClips <= 2, `pool ${name}: ${maxClips} clips at once`);
  check(worst < 1e-6, `pool ${name}: not equal power (${worst})`);
  check(fades.every((len) => len >= 4 && len <= 8), `pool ${name}: a fade outside 4 to 8 s`);
  caps.push(`${name}: ${fades.length} fades an hour, at most ${maxClips} clips`);
}

// the night's share and the files wanted
check(nightShare(12) === 0 && nightShare(23) === 1 && nightShare(3) === 1, 'night share at noon, 23, 3');
check(nightShare(20) > 0.4 && nightShare(20) < 0.6 && nightShare(6) > 0.4 && nightShare(6) < 0.6, 'dusk and dawn');
check(periodsWanted(12).length === 1 && periodsWanted(17.8).includes('night')
  && periodsWanted(3.7).includes('day'), 'periods wanted');

console.log(report.join('\n'));
console.log(caps.join('\n'));
console.log(fails.length ? 'FAIL:\n' + fails.join('\n') : 'homesoundcheck: all good');
process.exitCode = fails.length ? 1 : 0;
