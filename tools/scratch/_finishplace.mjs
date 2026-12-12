// The finish jingle's place on a stage and a lapped race: flow.myPlace after the race ends, and the
// jingle (game/moresounds.ts finishJingleOf). FINISHPLACE=1 for the fix.
import { createRaceFlow } from '../../src/raceflow.ts';
import { finishJingleOf } from '../../src/game/moresounds.ts';
const make = (count, playerAt) => Array.from({ length: count }, (_, i) => ({
  car: { _prog: -1, spec: { paint: '#fff' }, num: i + 1 }, player: i === playerAt }));
// a stage: everyone starts together, finishes in index order (the player at playerAt)
for (const [count, playerAt] of [[16, 11], [16, 0], [16, 15], [8, 3]]) {
  const cars = make(count, playerAt);
  const flow = createRaceFlow({ cars, total: 1000, laps: 1, stage: { finish: 1000 } });
  for (let step = 0; step < 4000 && flow.state !== 'done'; step++) {
    cars.forEach((entry, i) => { entry.car._prog = Math.min(1100, step * (1 + (count - i) * 0.01)); });
    flow.step(0.1);
  }
  if (flow.state !== 'done') flow.end();
  const row = flow.results.find((r) => r.player);
  console.log(`stage ${count} cars, player table P${row.pos}: myPlace ${flow.myPlace} -> ${
    finishJingleOf(flow.myPlace, flow.entries.length)}`);
}
