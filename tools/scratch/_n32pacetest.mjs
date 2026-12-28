// _n32pacetest.mjs - ?evenpace's pacer, the hard cases: never a step below 0 or not a number, the
// game clock never running away from the real one, in every mode. Measure only.
//   node _n32pacetest.mjs <pacing.ts url>
const { createFramePacer } = await import(process.argv[2]);
let bad = 0, worstDrift = 0, worstNegative = 0, count = 0;

/** Feeds frames (ms apart; a negative one is a stamp before the last) and checks every step. */
function run(name, frames, isFree) {
  const pacer = createFramePacer(process.argv[3] !== 'plain');
  let now = 1000, last = 1000, game = 0, real = 0, worst = 0, reached = false;
  for (const gap of frames) {
    now += gap;
    const step = pacer.step(now, last), raw = now - last;
    last = now;
    count++;
    if (!(step >= 0) || !Number.isFinite(step)) { bad++; worstNegative = Math.min(worstNegative, step); }
    if (raw > 0 && raw <= 250) { game += step; real += raw; worst = Math.max(worst, Math.abs(game - real)); }
    else { game = 0; real = 0; }
    if (pacer.mode === 'free') reached = true;
  }
  worstDrift = Math.max(worstDrift, worst);
  console.log(name.padEnd(58), 'frames', String(frames.length).padStart(6), '| worst drift', worst.toFixed(1).padStart(6), 'ms',
    '| mode free reached', reached, isFree && !reached ? '(!! expected free)' : '');
}

const off = (count) => Array.from({ length: count }, (_, at) => 19 + (at % 3));
run('20 ms frames (free), then a 40 ms stall, then 5-8 ms frames x30', [...off(60), 40, ...Array.from({ length: 30 }, (_, at) => 5 + (at % 4)), ...off(40)], true);
run('free, then a 300 ms pause, then 20 ms frames', [...off(60), 300, ...off(40)], true);
run('free, then a stamp before the last, then 20 ms frames', [...off(60), -5, ...off(40)], true);
run('free, then a repeated stamp (0), then 20 ms frames', [...off(60), 0, ...off(40)], true);
run('free, then 60 ms stalls x6, then 20 ms frames', [...off(60), 60, 60, 60, 60, 60, 60, ...off(40)], true);
run('only long frames (all stalls) from the start', Array.from({ length: 80 }, () => 40), false);
run('20 ms frames then back on the grid (16.67 x80)', [...off(60), ...Array.from({ length: 80 }, () => 1000 / 60)], true);
run('bursts 5-8 ms after a 33 ms frame, over and over', Array.from({ length: 600 }, (_, at) => (at % 9 === 0 ? 33 : 5 + (at % 4))), false);
// a fuzz: mixtures of everything
let seed = 99;
const random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
for (let round = 0; round < 40; round++) {
  const frames = [];
  for (let at = 0; at < 3000; at++) {
    const kind = random();
    frames.push(kind < 0.55 ? 16 + random() * 2 : kind < 0.8 ? 18.5 + random() * 3 : kind < 0.9 ? 5 + random() * 4
      : kind < 0.96 ? 30 + random() * 40 : kind < 0.98 ? -random() * 20 : kind < 0.99 ? 0 : 250 + random() * 300);
  }
  run(`fuzz ${round}`, frames, false);
}
console.log(`\nfinal: ${count} frames, steps below 0 or not a number: ${bad} (worst ${worstNegative}), worst drift ${worstDrift.toFixed(1)} ms`);
