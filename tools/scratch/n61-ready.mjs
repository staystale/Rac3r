// n61-ready.mjs - WHAT THE WAIT AFTER THE TAP CONSISTS OF (n61-flyrec.mjs TRACE=1): the pieces of
// ground painted before the climb starts, sheet by sheet, and the functions their time went to.
// node tools/scratch/n61-ready.mjs dir
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const [dir] = process.argv.slice(2), read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const round = (value) => Math.round(value * 10) / 10;

/** @returns the samples of a trace: when, how long, and the functions on the stack */
function samplesOf(file) {
  const { traceEvents } = read(file), nodes = new Map(), clocks = new Map(), samples = [];
  for (const { name, id, args } of traceEvents) {
    if (name === 'Profile') clocks.set(id, args.data.startTime);
  }
  const chunks = traceEvents.filter(({ name }) => name === 'ProfileChunk')
    .sort((one, two) => one.ts - two.ts);
  for (const { id, args: { data } } of chunks) {
    for (const node of data.cpuProfile?.nodes ?? []) nodes.set(`${id}:${node.id}`, node);
    (data.cpuProfile?.samples ?? []).forEach((sample, index) => {
      const at = (clocks.get(id) ?? 0) + data.timeDeltas[index];
      clocks.set(id, at);
      const stack = [];
      for (let node = nodes.get(`${id}:${sample}`); node; node = nodes.get(`${id}:${node.parent}`)) {
        stack.push(`${node.callFrame.functionName || '(anonymous)'} ${
          (node.callFrame.url ?? '').split('/').pop().split('?')[0]}`);
      }
      samples.push({ at, ms: (data.timeDeltas[index + 1] ?? 0) / 1000, stack });
    });
  }
  return samples;
}

/** Prints the functions of the waits in a trace, the way out and the way in apart. */
function printTrace(file) {
  const waits = [];
  for (const sample of samplesOf(file)) {
    if (!sample.stack.some((name) => name.startsWith('workReady '))) continue;
    if (!waits.length || sample.at - waits.at(-1).at(-1).at > 3e6) waits.push([]);
    waits.at(-1).push(sample);
  }
  waits.forEach((wait, index) => {
    const whole = new Map(), alone = new Map();
    for (const { ms, stack } of wait) {
      alone.set(stack[0], (alone.get(stack[0]) ?? 0) + ms);
      for (const name of new Set(stack)) whole.set(name, (whole.get(name) ?? 0) + ms);
    }
    const top = (map, count) => [...map].sort((one, two) => two[1] - one[1]).slice(0, count)
      .map(([name, ms]) => `${name} ${ms.toFixed(0)}`).join(' | ');
    console.log(`  wait ${index + 1} with calls: ${top(whole, 34)}\n    alone: ${top(alone, 14)}`);
  });
}

for (const name of readdirSync(dir).sort()) {
  if (!/-(in|out)\.json$/.test(name)) continue;
  const { rows, pieces = [], floor } = read(`${dir}/${name}`);
  const tapped = rows.filter(({ phase }) => phase === 'ready');
  if (!tapped.length) continue;
  const flown = rows.find(({ t, phase }) => t > tapped[0].t && phase !== 'ready');
  const wait = pieces.filter(({ phase, t }) => phase === 'ready' && t <= flown.t);
  const prep = wait.filter((piece) => piece.name === 'step'), sheets = new Map();
  for (const piece of wait.filter((one) => one.name === 'paintSheet')) {
    const key = piece.rect.map(round).join(' '), had = sheets.get(key)
      ?? { ms: 0, bands: 0, px: piece.px, from: piece.t };
    had.ms += piece.ms;
    had.bands++;
    had.isDone = piece.isDone;
    had.to = piece.t + piece.ms;
    sheets.set(key, had);
  }
  const sum = (list) => list.reduce((total, { ms }) => total + ms, 0);
  console.log(`\n${name}: wait ${round(flown.t - tapped[0].t)} ms in ${tapped.length} frames; `
    + `camera ${round(tapped[0].camX)} ${round(tapped[0].camY)}, climbs from ${
      round(tapped.at(-1).metres)} m; floor ${JSON.stringify(floor)}`);
  console.log(`  frames' own work ${round(tapped.reduce((total, { work }) => total + work, 0))
  } ms; tiles for the climb: ${prep.length} pieces ${round(sum(prep))} ms`);
  for (const [key, had] of sheets) {
    console.log(`  sheet x0 y0 x1 y1 ${key}: ${had.px.join(' x ')} px, ${had.bands} bands, ${
      round(had.ms)} ms, ${had.isDone ? 'whole' : 'part'}, from ${round(had.from - tapped[0].t)
    } to ${round(had.to - tapped[0].t)} ms after the tap`);
  }
  const trace = `${dir}/${name.replace(/-(in|out)\.json$/, '.trace.json')}`;
  if (/-in\.json$/.test(name) && existsSync(trace)) printTrace(trace);
}
