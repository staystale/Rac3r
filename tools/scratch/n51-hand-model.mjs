// n51-hand-model.mjs - READS n51-hand-run.mjs's json: where the land is SHOWN each frame, modelled
// from the trip's own numbers, and the steps in it where the layer and the live game hand over.
// The model (a compositor animation shows its place at display time, one lag after the frame's
// start; a canvas, and a position the frame step sets, are shown at the frame's own place):
//   live frame: shown = the live place (px)       layer on its animation: shown = place + speed x lag
//   layer set by the frame step (?flyhand): shown = the live place + the layer's lead
// A step is how far a frame's move differs from the speed x the frame's time. LAGS (ms): 17 and 33
// are one and two frames. node tools/scratch/n51-hand-model.mjs file.json [more.json]
import { readFileSync } from 'node:fs';

// s: a frame longer than this near a switch means the machine stalled there (not the game)
const DISTURBED_S = 0.06;
const LAGS = (process.env.LAGS || '16.7,33.3').split(',').map(Number);
const median = (list) => [...list].sort((one, two) => one - two)[list.length >> 1] ?? 0;

/** @returns the per-frame shown place (css px) for a lag (ms) */
function shownSeries(rows, lagMs, speedPx) {
  return rows.map((row) => {
    const isLayer = row.covered || row.up || row.phase === 'joining';
    if (!isLayer) return row.metres * row.ppm;
    if (row.up) return row.metres * row.ppm + row.lead;
    return row.metres * row.ppm + speedPx * lagMs / 1000;
  });
}

/** Prints the steps round one switch (index of the first frame after it). */
function report(label, rows, shown, speedPx, at) {
  if (at < 4 || at > rows.length - 5) return console.log(`    ${label}: not in the trip`);
  const steps = [], changes = [];
  let disturbed = 0;
  for (let i = at - 4; i <= at + 4; i++) {
    const dt = Math.min(1, (rows[i].t - rows[i - 1].t) / 1000);
    if (dt > DISTURBED_S) disturbed = Math.max(disturbed, dt * 1000);
    steps.push((shown[i] - shown[i - 1]) - speedPx * dt);
    changes.push((((shown[i] - shown[i - 1]) / dt - (shown[i - 1] - shown[i - 2]) / ((rows[i - 1].t
      - rows[i - 2].t) / 1000)) / speedPx) * 100);
  }
  const worst = Math.max(...steps.map(Math.abs)), speedChange = Math.max(...changes.map(Math.abs));
  console.log(`    ${label}: largest step ${worst.toFixed(2)} css px, speed change per frame `
    + `${speedChange.toFixed(1)} % of the cruise${disturbed ? ` (DISTURBED: a frame of ${disturbed.toFixed(0)} ms in the window)` : ""}; steps ${steps.map((one) => one.toFixed(1)).join(' ')}`);
}

for (const file of process.argv.slice(2)) {
  const { rows, stats } = JSON.parse(readFileSync(file, 'utf8'));
  const covered = rows.filter((row, i) => i && row.covered && rows[i - 1].covered);
  const speeds = covered.map((row) => {
    const prev = rows[rows.indexOf(row) - 1];
    return (row.metres - prev.metres) * row.ppm / ((row.t - prev.t) / 1000);
  }).filter((one) => Number.isFinite(one) && one > 0);
  const speedPx = median(speeds);
  const gaps = rows.slice(1).map((row, i) => row.t - rows[i].t);
  const first = rows.findIndex((row) => row.covered), last = rows.findLastIndex((row) => row.covered);
  const hand = rows.filter((row) => row.up || row.hand > 0);
  console.log(`== ${file}: ${rows.length} frames, trip ${(rows.at(-1).t - rows[0].t).toFixed(0)} ms,`
    + ` cruise ${speedPx.toFixed(1)} css px/s (${(speedPx / 60).toFixed(2)} per 60 Hz frame),`
    + ` frame median ${median(gaps).toFixed(1)} ms max ${Math.max(...gaps).toFixed(1)}`);
  console.log(`   covered frames ${first}..${last}; hand rows ${hand.length}, frame ms in them: `
    + `${hand.slice(1).map((row, i) => (row.t - hand[i].t).toFixed(0)).join(' ')}; lag used `
    + `${stats.handLagMs.toFixed(1)} ms`);
  console.log(`   stats: waits ${stats.waits} slowed ${stats.slowed} lateLooks ${stats.lateLooks}`
    + ` denseMissed ${stats.denseMissed} sideSlackM ${Number(stats.sideSlackM).toFixed(1)}`
    + ` mostStripMb ${Number(stats.mostStripMb).toFixed(1)} mostSheetMb ${Number(stats.mostSheetMb).toFixed(1)}`
    + ` hand frames ${stats.handFrames} capped ${stats.handCapped} dropped ${stats.dropped}`);
  const goes = rows.findIndex((row, i) => i > first && !row.covered && !row.up
    && row.phase !== 'joining');
  for (const lag of LAGS) {
    console.log(`  lag ${lag} ms:`);
    const shown = shownSeries(rows, lag, speedPx);
    report('live -> layer', rows, shown, speedPx, first);
    report('layer -> live', rows, shown, speedPx, goes);
  }
}
