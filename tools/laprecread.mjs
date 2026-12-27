// laprecread.mjs - READS THE LAP RECORDER'S LAPS (?laprec=1, src/game/laprec.ts) from the report
// log of serve.mjs (RAC3R_REPORT_LOG, default <tmpdir>/rac3r-phone-report.jsonl): prints one line
// per lap and writes each lap to its own JSON file.
//
//   node tools/laprecread.mjs <log file> <output folder>
//
// A line: track, car, lap time, clean, flying (f) or from a standstill (s), top speed km/h, the
// share of the lap at full throttle and the share braking. A file <track>_<car>_<time>_<id>.json
// holds the lap's facts (car, build, levels, tyre, weather, aids, ...) and "samples": hz and one
// array per channel in SI units - t s, x y m, heading rad, vx vy m/s, yaw rad/s, steer -1..1
// (right positive), throttle brake 0..1, handbrake 0/1, gear, wheelsOff (bits: front left, front
// right, rear left, rear right). The same lap posted twice is written once.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { unpackTape } from '../src/game/laptape.ts';

const FULL_THROTTLE = 0.98, BRAKING = 0.05;
const [logFile, outDir] = process.argv.slice(2);
if (!logFile || !outDir) {
  console.log('usage: node tools/laprecread.mjs <log file> <output folder>');
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });

/**
 * One lap's samples in SI units.
 * @param {object} tape the packed tape of a lap post
 * @returns {object|null} hz and the channels, or null when the tape is damaged
 */
function samplesOf(tape) {
  const raw = unpackTape(tape);
  if (!raw) return null;
  const count = raw.x.length;
  return {
    hz: tape.hz, n: count, t: raw.x.map((_, i) => +(i / tape.hz).toFixed(4)),
    x: raw.x.map((cm) => cm / 100), y: raw.y.map((cm) => cm / 100),
    heading: raw.head.map((unit) => unit / 1e4), vx: raw.vx.map((cm) => cm / 100),
    vy: raw.vy.map((cm) => cm / 100), yaw: raw.yaw.map((unit) => unit / 1e3),
    steer: raw.steer.map((unit) => +(unit / 127).toFixed(4)),
    throttle: raw.throttle.map((unit) => +(unit / 255).toFixed(4)),
    brake: raw.brake.map((unit) => +(unit / 255).toFixed(4)),
    handbrake: raw.flags.map((bits) => bits & 1), gear: raw.gear,
    wheelsOff: raw.flags.map((bits) => (bits >> 1) & 15),
  };
}

/**
 * The share of samples a test holds for.
 * @param {number[]} values the channel
 * @param {(value: number) => boolean} test the test
 * @returns {number} 0..1
 */
const shareOf = (values, test) => values.filter(test).length / Math.max(1, values.length);

const seen = new Set();
let lines = 0;
for (const text of readFileSync(logFile, 'utf8').split('\n')) {
  if (!text.includes('"kind":"lap"')) continue;
  let post;
  try { post = JSON.parse(text); } catch { continue; }
  const lap = post.lap;
  if (post.kind !== 'lap' || !lap || seen.has(lap.id)) continue;
  seen.add(lap.id);
  const samples = samplesOf(lap.tape);
  if (!samples) {
    console.log(`${lap.level} ${lap.car} ${lap.id}: tape damaged, skipped`);
    continue;
  }
  const top = Math.max(...samples.vx.map((vx, i) => Math.hypot(vx, samples.vy[i]))) * 3.6;
  const full = shareOf(samples.throttle, (value) => value >= FULL_THROTTLE);
  const brake = shareOf(samples.brake, (value) => value >= BRAKING);
  const name = `${lap.level}_${lap.car}${lap.build ? '-' + lap.build.split(':')[1] : ''}`
    + `_${lap.time.toFixed(2)}_${lap.id}.json`;
  const { tape, ...facts } = lap;
  writeFileSync(join(outDir, name), JSON.stringify({ ...facts, at: post.at, samples }));
  console.log(`${lap.level.padEnd(20)} ${(lap.build || lap.car).padEnd(16)} ${lap.time.toFixed(2)} s`
    + ` ${lap.clean ? 'clean' : 'dirty'} ${lap.flying ? 'f' : 's'} top ${top.toFixed(0)} km/h`
    + ` full throttle ${(full * 100).toFixed(0)}% braking ${(brake * 100).toFixed(0)}%`);
  lines++;
}
console.log(`${lines} laps written to ${outDir}`);
