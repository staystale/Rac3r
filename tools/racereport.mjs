// racereport.mjs - read a race out of the report log (?racereport=1 with ?report=1,
// src/ui/reportrace.ts; serve.mjs appends the posts to RAC3R_REPORT_LOG): the results post holds a
// `results.race` block (a partial post, from a race left early, holds it with partial: true).
// Prints, per race, a short table: one line per driver (rank, car, levels, skill / pace / corner
// gain, laps, touches, spins, road leavings, rolls) and the rolls one by one with their cause.
// node tools/racereport.mjs <report.jsonl> [--all]   (the last race of a session; --all: each)
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.log('usage: node tools/racereport.mjs <report.jsonl> [--all]');
  process.exit(1);
}
const isAll = process.argv.includes('--all');

/**
 * The race posts of the log, the later post of one race replacing the earlier.
 * @returns {object[]} the posts, in the order the races were first seen
 */
function readRaces() {
  const byKey = new Map();
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    let post;
    try { post = JSON.parse(line); } catch { continue; }
    const race = post.kind === 'results' && post.results && post.results.race;
    if (!race) continue;
    const key = post.session + '#' + race.race;
    const kept = byKey.get(key);
    if (!kept || !race.partial || kept.race.partial) byKey.set(key, { post, race });
  }
  return [...byKey.values()];
}

const pad = (text, width) => String(text ?? '-').padEnd(width).slice(0, width);
const fmt = (value) => (value == null ? '-' : value);
const levelsOf = (levels) => (levels
  ? ['engine', 'body', 'suspension', 'drivetrain'].map((stat) => levels[stat]).join('/') : 'stock');
// the dealt rank, and the one the final skill reads as when that differs
const rankOf = (drv) => (drv.rankSkill && drv.rankSkill !== drv.rank
  ? `${drv.rank} (${drv.rankSkill})` : drv.rank);
const lapsOf = (laps) => (laps && laps.length ? laps.map((lap) => lap.toFixed(1)).join(' ') : '-');

/**
 * Prints one race.
 * @param {{post: object, race: object}} entry the race's post
 */
function printRace({ post, race }) {
  const run = post.run || {};
  console.log(`\n${post.level} ${run.event ?? ''} ${race.partial ? 'PARTIAL ' : ''}t=${race.t}s `
    + `diff ${race.difficulty.name} stop ${fmt(race.stop)} (null = Story or CUSTOM) `
    + `ai ${run.ai ?? '-'} laps ${run.laps ?? '-'}`);
  console.log(pad('id', 3) + pad('driver', 14) + pad('rank (by skill)', 17) + pad('car', 22)
    + pad('E/B/S/D', 9) + pad('skill', 6) + pad('pace', 6) + pad('cgain', 6)
    + pad('tch', 4) + pad('spn', 4) + pad('off', 4) + pad('rol', 4) + 'laps (s)');
  for (const drv of race.drivers.slice().sort((one, two) => one.id - two.id)) {
    console.log(pad(drv.id, 3) + pad(drv.name, 14) + pad(rankOf(drv), 17) + pad(drv.car, 22)
      + pad(levelsOf(drv.levels), 9) + pad(drv.skill, 6) + pad(drv.pace, 6)
      + pad(drv.cornerGain, 6) + pad(drv.touches, 4) + pad(drv.spins, 4) + pad(drv.offs, 4)
      + pad(drv.rolls, 4) + lapsOf(drv.laps));
  }
  if (race.rolls.length) console.log('rolls: t id place lap frac speed g cause (surface, hit) x y');
  for (const roll of race.rolls) {
    console.log(`  ${roll.t} #${roll.id} P${roll.place} L${roll.lap} ${roll.frac} `
      + `${roll.speed}m/s ${roll.g}g ${roll.cause} (${fmt(roll.surface)}, ${fmt(roll.hit)}) `
      + `${roll.x} ${roll.y}`);
  }
  const events = (name, list) => list.length && console.log(`${name}: `
    + list.map((each) => `${each.t}s #${each.id} P${each.place}`).join(', '));
  events('spins', race.spins);
  events('road leavings', race.offs);
}

const races = readRaces();
if (!races.length) console.log('no race posts in the log');
const lastOfSession = new Map();
for (const entry of races) lastOfSession.set(entry.post.session, entry);
for (const entry of isAll ? races : lastOfSession.values()) printRace(entry);
