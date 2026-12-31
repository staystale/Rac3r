// n61-flytrace.mjs - WHAT THE LONG FRAMES OF A FLIGHT DO (n61-flyrec.mjs TRACE=1): from the trace's
// CPU samples, the functions the time went to (with what they called, and alone), in the frame
// callbacks and timers that took more than some ms of the page's own CPU time (not the wall clock:
// on a busy machine a frame also waits for other programs).
// node tools/scratch/n61-flytrace.mjs file.trace.json [ms, 40] [rows, 14]   env: WINDOW=from,to (s:
//   all that ran in it, a frame, and nothing else)
import { readFileSync } from 'node:fs';

const [file, leastMs = '40', rowsWanted = '14'] = process.argv.slice(2);
const { traceEvents } = JSON.parse(readFileSync(file, 'utf8'));
const nodes = new Map(), samples = [];
const starts = new Map();
for (const event of traceEvents) {
  if (event.name === 'Profile') starts.set(event.id, event.args.data.startTime);
}
const clocks = new Map(starts);
const chunks = traceEvents.filter((event) => event.name === 'ProfileChunk')
  .sort((one, two) => one.ts - two.ts);
for (const { id, args } of chunks) {
  const { cpuProfile, timeDeltas } = args.data;
  for (const node of cpuProfile?.nodes ?? []) nodes.set(`${id}:${node.id}`, { ...node, id });
  (cpuProfile?.samples ?? []).forEach((sample, index) => {
    const at = (clocks.get(id) ?? 0) + timeDeltas[index];
    clocks.set(id, at);
    samples.push({ at, key: `${id}:${sample}`, id, took: timeDeltas[index + 1] ?? 0 });
  });
}
const nameOf = ({ callFrame }) => `${callFrame.functionName || '(anonymous)'} ${
  (callFrame.url ?? '').split('/').slice(-2).join('/').split('?')[0]}:${callFrame.lineNumber + 1}`;

/** @returns the functions on the stack of a sample, the top one first */
function stackOf({ key, id }) {
  const stack = [];
  for (let at = nodes.get(key); at; at = nodes.get(`${id}:${at.parent}`)) stack.push(nameOf(at));
  return stack;
}

/** Prints where the time between two moments went. */
function report(title, from, to) {
  const whole = new Map(), alone = new Map();
  for (const sample of samples) {
    if (sample.at < from || sample.at > to) continue;
    const stack = stackOf(sample), ms = sample.took / 1000;
    alone.set(stack[0], (alone.get(stack[0]) ?? 0) + ms);
    for (const name of new Set(stack)) whole.set(name, (whole.get(name) ?? 0) + ms);
  }
  const top = (map) => [...map].sort((one, two) => two[1] - one[1]).slice(0, Number(rowsWanted));
  console.log(`\n${title}`);
  console.log('  with calls: ' + top(whole).map(([name, ms]) => `${name} ${ms.toFixed(1)}`)
    .join(' | '));
  console.log('  alone: ' + top(alone).map(([name, ms]) => `${name} ${ms.toFixed(1)}`).join(' | '));
}
const tasks = traceEvents.filter((event) => ['FireAnimationFrame', 'TimerFire'].includes(event.name)
  && (event.tdur ?? event.dur) > Number(leastMs) * 1000);
const first = Math.min(...traceEvents.filter((event) => event.name === 'FireAnimationFrame')
  .map((event) => event.ts));
const { WINDOW } = process.env;
if (WINDOW) {
  const [from, to] = WINDOW.split(',').map((each) => first + Number(each) * 1e6);
  report(`from ${WINDOW}, ${traceEvents.filter((event) => event.name === 'FireAnimationFrame'
    && event.ts > from && event.ts < to).length} frames`, from, to);
}
for (const task of WINDOW ? [] : tasks) {
  report(`${task.name} at ${((task.ts - first) / 1e6).toFixed(2)} s, ${(task.dur / 1000)
    .toFixed(0)} ms, CPU ${((task.tdur ?? 0) / 1000).toFixed(0)}`, task.ts, task.ts + task.dur);
}
