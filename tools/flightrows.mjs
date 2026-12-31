// flightrows.mjs - A STORY FLIGHT FRAME BY FRAME from the phone's report (?report=1, kind
// "flightrows": game/flyreport.ts): how far the land moved on the screen in each frame, and the
// frames in which it stood, jumped or changed its speed, or came late, with what ran round them.
// node tools/flightrows.mjs report.jsonl [--since ISO] [--all]   (--all: every frame)
import { readFileSync } from 'node:fs';

const [file, ...options] = process.argv.slice(2), isAll = options.includes('--all');
const since = options.includes('--since') ? options[options.indexOf('--since') + 1] : '';
const PHASES = ['', 'ready', 'climb', 'cruise', 'leaving', 'look', 'joining', 'over', 'landing'];
// css px a step may differ from the mean of its neighbours', and ms that make a frame late
const UNEVEN_PX = 1.5, LATE_MS = 25;

const flights = new Map();
for (const line of readFileSync(file, 'utf8').split('\n')) {
  if (!line.includes('"kind":"flightrows"')) continue;
  const { at = '', session, flight } = JSON.parse(line);
  if (at < since) continue;
  const key = `${session} ${flight.from} -> ${flight.to} (${flight.of} frames)`;
  const own = flights.get(key + (flight.first ? '' : ` ${flights.size}`))
    ?? [...flights].reverse().find(([name]) => name.startsWith(key))?.[1];
  const rows = flight.first && own ? own : [];
  if (!flight.first) flights.set(`${key} ${flights.size}`, Object.assign(rows, { at }));
  for (const row of flight.rows) {
    rows.push(Object.fromEntries(flight.fields.map((name, index) => [name, row[index]])));
  }
}

/** @returns the css px the land in the middle of the screen moved from one frame to the next */
function moved(one, two) {
  const across = (two.x - one.x) * two.ppm, along = (two.y - one.y) * two.ppm;
  // (from the live game to the fields or back: along the trip, which both know)
  if (!one.by !== !two.by) return Math.abs((two.metres - one.metres) * two.ppm);
  return Math.hypot(across, along);
}

for (const [name, rows] of flights) {
  console.log(`\n${rows.at.slice(0, 19)} ${name}`);
  const steps = rows.map((row, index) => (index ? moved(rows[index - 1], row) : 0));
  // (px a 60th of a second of the frame's own game time)
  const speed = steps.map((px, index) => px / Math.max(1, rows[index].step) * (1000 / 60));
  let time = 0, shown = 0;
  rows.forEach((row, index) => {
    time += row.gap;
    const mean = (speed[index - 1] + speed[index + 1]) / 2, off = speed[index] - mean;
    const isOdd = index > 1 && index < rows.length - 1 && Math.abs(off) * row.step * 60 / 1000 > UNEVEN_PX;
    const before = rows[index - 1] ?? row;
    if (!isAll && !isOdd && row.gap <= LATE_MS && row.by === before.by) return;
    shown++;
    console.log(`  ${(time / 1000).toFixed(3)} ${PHASES[row.phase].padEnd(8)}by ${row.by} gap ${
      row.gap} step ${row.step} moved ${steps[index].toFixed(1)} px (even: ${(mean * row.step
      * 60 / 1000).toFixed(1)}) zoom ${row.ppm} lead ${row.lead} | before it: work ${before.work
    }, till the next task ${before.after}, pieces ${before.pieces}, level ${before.change
    }, uploads ${before.uploads} | late ${row.late}, its work ${row.work}${isOdd ? '  UNEVEN' : ''
    }${row.gap > LATE_MS ? '  LATE' : ''}`);
  });
  console.log(`  ${rows.length} frames, ${shown} shown`);
}
