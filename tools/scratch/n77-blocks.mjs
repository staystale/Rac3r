// n77-blocks.mjs - THE LONGEST TASKS OF A FLIGHT and what they were made of, from its trace
// (n61-flyrec.mjs TRACE=1): the page's functions, and the browser's own events in them.
// node tools/scratch/n77-blocks.mjs dir/on-thruston-caravan-r0 [ms, 20] [phases, joining,over]
import { readFileSync } from 'node:fs';

const [base, leastMs = '20', phases = 'leaving,joining,over'] = process.argv.slice(2);
const { traceEvents } = JSON.parse(readFileSync(`${base}.trace.json`, 'utf8'));
const marks = traceEvents.filter(({ name }) => /^flight /.test(name));
const page = marks[0]?.tid, pid = marks[0]?.pid, nodes = new Map(), samples = [], clocks = new Map();
for (const event of traceEvents) {
  if (event.name === 'Profile') clocks.set(event.id, event.args.data.startTime);
}
for (const { id, args } of traceEvents.filter(({ name }) => name === 'ProfileChunk')
  .sort((one, two) => one.ts - two.ts)) {
  const { cpuProfile, timeDeltas } = args.data;
  for (const node of cpuProfile?.nodes ?? []) nodes.set(`${id}:${node.id}`, node);
  (cpuProfile?.samples ?? []).forEach((sample, index) => {
    const at = (clocks.get(id) ?? 0) + timeDeltas[index];
    clocks.set(id, at);
    samples.push({ at, id, sample, took: (timeDeltas[index + 1] ?? 0) / 1000 });
  });
}

/** @returns the functions on a sample's stack, the top one first */
function stackOf({ id, sample }) {
  const stack = [];
  for (let at = nodes.get(`${id}:${sample}`); at; at = nodes.get(`${id}:${at.parent}`)) {
    const { functionName, url, lineNumber } = at.callFrame;
    stack.push(`${functionName || '-'} ${(url ?? '').split('/').pop().split('?')[0]}:${lineNumber + 1}`);
  }
  return stack;
}
const tasks = traceEvents.filter(({ name, tid, pid: own, dur }) => name === 'RunTask' && tid === page
  && own === pid && dur > Number(leastMs) * 1000);
for (const way of ['out', 'in']) {
  const { rows } = JSON.parse(readFileSync(`${base}-${way}.json`, 'utf8'));
  const mark = marks.find(({ name }) => Math.abs(Number(name.slice(7)) - rows[0].t) < 3000);
  if (!mark) { console.log(way, 'no mark'); continue; }
  const shift = mark.ts / 1000 - Number(mark.name.slice(7)), flown = rows.filter(({ phase }) => phase);
  console.log(`\n#### ${way}`);
  for (const task of tasks) {
    const at = task.ts / 1000 - shift, row = flown.filter(({ t }) => t <= at + 4).at(-1);
    if (!row || at > flown.at(-1).t || !phases.split(',').includes(row.phase)) continue;
    const sums = new Map(), alone = new Map(), events = new Map(), end = task.ts + task.dur;
    for (const one of samples) {
      if (one.at < task.ts || one.at > end) continue;
      const stack = stackOf(one);
      alone.set(stack[0], (alone.get(stack[0]) ?? 0) + one.took);
      for (const name of new Set(stack)) sums.set(name, (sums.get(name) ?? 0) + one.took);
    }
    for (const { name, ts, dur, tid, pid: own } of traceEvents) {
      if (dur > 1000 && tid === page && own === pid && ts >= task.ts && ts < end && name !== 'RunTask') {
        events.set(name, (events.get(name) ?? 0) + dur / 1000);
      }
    }
    const top = (map, count) => [...map].sort((one, two) => two[1] - one[1]).slice(0, count)
      .map(([name, ms]) => `${name} ${ms.toFixed(1)}`).join(' | ');
    console.log(`${row.phase} ${((at - flown[0].t) / 1000).toFixed(2)} s: ${(task.dur / 1000).toFixed(0)
    } ms (CPU ${((task.tdur ?? 0) / 1000).toFixed(0)})\n   events ${top(events, 8)}\n   calls ${
      top(sums, 34)}\n   alone ${top(alone, 8)}`);
  }
}
