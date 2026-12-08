// f1pace.mjs - THE F1 TEAM CARS' LAPS, SOLO, SAME DRIVER (the lap-time benchmark: tools/lapdriver.mjs's
// driver, a lap each to the millisecond), first to last and in order. The pace of the cars follows
// their levels with ?f1spread=1 (src/newcars16.ts), the old rows without.
//   [F1SPREAD=1] node tools/f1pace.mjs [level]      level default thruston
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../src/vehicle.ts';
import * as L from '../src/lab.ts';
import { createAutoDriver } from '../src/ai/autodrive.ts';
import { measureLaunchNow } from '../src/carmeasure.ts';

const levelId = process.argv[2] || 'thruston';
const TEAMS = ['freeari', 'maclaren', 'sowber', 'renolt', 'toyoter', 'rossa', 'bullock', 'willums',
  'honder', 'indya'];
L.setLevel(levelId);
const lv = L.LEVEL, track = lv.subtrack, total = track.totalDist;
const rows = [];
for (const team of TEAMS) {
  const car = makeCar('f1t-' + team);
  reset(car, lv.spawn.x, lv.spawn.y, lv.spawn.heading);
  const driver = createAutoDriver(track);
  let time = 0, top = 0;
  while (driver.state.travelled < total && time < 600) {
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    top = Math.max(top, Math.hypot(car.vx, car.vy));
    step(car, driver.drive(car), PHYSICS_STEP_SECONDS);
    time += PHYSICS_STEP_SECONDS;
  }
  rows.push({ team, lap: time, top: top * 3.6, done: driver.state.travelled >= total });
}
const best = Math.min(...rows.map((row) => row.lap)), worst = Math.max(...rows.map((row) => row.lap));
for (const row of rows) {
  console.log(`${row.team.padEnd(9)} ${row.lap.toFixed(3)} s  +${(row.lap - best).toFixed(3)}  top ${row.top.toFixed(0)} km/h${row.done ? '' : '  DID NOT FINISH'}`);
}
// (the lap driver's corner speeds come from the grip alone: the cars' power and downforce do not show
// in it, so the garage's own launch measure shows the engine and the gear change: top speed, 0-100)
const pulls = TEAMS.map((team) => {
  const figures = measureLaunchNow('f1t-' + team);
  return `${team} ${figures.topKph.toFixed(0)} km/h, ${figures.zeroTo100.toFixed(2)} s`;
});
console.log('top speed, 0-100: ' + pulls.join('; '));
console.log(`spread ${(worst - best).toFixed(3)} s (${((worst - best) / best * 100).toFixed(2)} % of the best lap), order ${[...rows].sort((one, two) => one.lap - two.lap).map((row) => row.team).join(' > ')}`);
