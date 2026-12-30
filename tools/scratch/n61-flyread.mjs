// n61-flyread.mjs - reads the flights n61-flyrec.mjs recorded: for each, by phase, the land's speed
// on the screen (css px / s at the middle of the screen) and its jump from frame to frame against
// an even motion, the long frames and our work in them, and the sky's largest step.
// node tools/scratch/n61-flyread.mjs dir [name part] [rows]
import { readdirSync, readFileSync } from 'node:fs';

const [dir, part = '', isRows] = process.argv.slice(2);
const REFRESH_S = 1 / 60;
const PHASES = ['climb', 'cruise', 'leaving', 'look', 'joining', 'over', 'landing'];

/** The land's way on the screen a frame, css px, and what an even motion would give. */
function motion(rows) {
  const cruise = 671, taken = rows.findIndex((row) => row.up
    || (row.phase === 'joining' && row.lead > 0));
  const onGlass = (row, index) => row.metres + (row.covered && (taken < 0 || index < taken)
    ? cruise / row.ppm * REFRESH_S : 0);
  const peak = Math.min(...rows.filter((row) => row.zoom > 0).map((row) => row.zoom));
  return rows.map((row, index) => {
    const last = rows[index - 1];
    if (!last || row.t <= last.t) return { ...row, dt: 0, px: 0, speed: 0 };
    const dt = row.t - last.t, isLive = !row.covered && !last.covered;
    const ppm = (one) => one.ppm * (one.covered ? 1 : one.zoom / peak);
    // (the compositor shows the layer where it is a frame on from the place read at a frame's start,
    // the page's own drawing where it was put: the place on the glass is told from both)
    const metres = isLive && row.level === last.level ? row.way * (last.camY - row.camY)
      : onGlass(row, index) - onGlass(last, index - 1);
    const px = metres * (ppm(row) + ppm(last)) / 2;
    return { ...row, dt, px, speed: px / dt * 1000 };
  });
}
const most = (list) => (list.length ? Math.max(...list) : 0);
for (const file of readdirSync(dir).filter((name) => name.endsWith('.json')
  && !name.includes('trace') && name.includes(part))) {
  const { rows, long, stats } = JSON.parse(readFileSync(`${dir}/${file}`, 'utf8'));
  const flown = motion(rows.filter((row) => row.phase && row.phase !== 'ready'));
  const span = flown.length ? (flown.at(-1).t - flown[0].t) / 1000 : 0;
  console.log(`\n${file}: ${flown.length} frames, ${span.toFixed(2)} s, over 25 ms ${flown.filter(
    (row) => row.dt > 25).length}, over 34 ms ${flown.filter((row) => row.dt > 34).length}, longest `
    + `${most(flown.map((row) => row.dt)).toFixed(0)}; waits ${stats.waits} slowed ${stats.slowed}`
    + ` capped ${stats.handCapped} strips ${stats.mostStripMb.toFixed(0)} MB sheets ${
      stats.mostSheetMb.toFixed(0)} MB dense ${stats.denseMb.toFixed(1)} missed ${stats.denseMissed}`);
  const live = flown.filter((row) => ['climb', 'cruise', 'over', 'landing'].includes(row.phase));
  const slow = (least) => live.filter((row) => row.dt > least).length;
  console.log(`  LIVE frames ${live.length}: over 25 ms ${slow(25)}, over 34 ms ${slow(34)
  }, over 50 ms ${slow(51)}, longest ${most(live.map((row) => row.dt)).toFixed(0)}`);
  for (const phase of PHASES) {
    const own = flown.filter((row) => row.phase === phase && row.dt);
    if (!own.length) continue;
    // (the jump: how far a frame's way is from the mean speed of its neighbours over its time)
    const jumps = own.map((row) => {
      const at = flown.indexOf(row), near = [flown[at - 1], flown[at + 1]].filter((one) => one?.dt);
      const mean = near.reduce((sum, one) => sum + one.speed, 0) / Math.max(1, near.length);
      return Math.abs(row.px - mean * row.dt / 1000);
    });
    const speeds = own.map((row) => row.speed), sorted = [...jumps].sort((one, two) => one - two);
    console.log(`  ${phase.padEnd(8)} ${String(own.length).padStart(4)} fr ${((own.at(-1).t
      - own[0].t) / 1000).toFixed(2)} s  speed ${Math.min(...speeds).toFixed(0)}..${most(speeds)
      .toFixed(0)}  jump p50 ${sorted[sorted.length >> 1].toFixed(2)} max ${most(jumps).toFixed(1)
    } px  frame max ${most(own.map((row) => row.dt)).toFixed(0)} ms  work max ${most(own.map(
      (row) => row.work)).toFixed(0)} p50 ${own.map((row) => row.work).sort((one, two) => one - two)[
      own.length >> 1].toFixed(1)} ms`);
  }
  const sky = (key) => most(rows.slice(1).map((row, index) => Math.abs(row[key] - rows[index][key])));
  const ends = (key) => `${rows[0][key].toFixed(2)}>${rows.at(-1)[key].toFixed(2)}`;
  console.log('  sky start>end (largest step): ' + ['dark', 'rain', 'snow', 'wet', 'lying', 'water']
    .map((key) => `${key} ${ends(key)} (${sky(key).toFixed(2)})`).join('  '));
  for (const one of long.filter((entry) => entry.ms > 40)) {
    const at = rows.findLast((row) => row.t <= one.t + 5);
    console.log(`  long ${one.ms.toFixed(0)} ms in ${at?.phase} work ${at?.work.toFixed(0)}: ${
      one.scripts.join(' | ')}`);
  }
  if (isRows) for (const row of flown) console.log(`   ${row.t.toFixed(0)} ${row.phase} dt ${
    row.dt.toFixed(1)} m ${row.metres.toFixed(1)} z ${row.zoom.toFixed(3)} px ${row.px.toFixed(2)
  } v ${row.speed.toFixed(0)} lead ${row.lead.toFixed(1)} work ${row.work.toFixed(1)}`);
}
