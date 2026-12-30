// n61-under.mjs - WHERE THE TIME UNDER ONE FUNCTION WENT, from a flight's trace (n61-flyrec.mjs
// TRACE=1): its callees with all they call, and alone, in ms, and how often it was sampled anew.
// node tools/scratch/n61-under.mjs file.trace.json "paintStrip render/flyview.ts" [rows, 30]
import { readFileSync } from 'node:fs';

const [file, wanted, rows = '30'] = process.argv.slice(2);
const { traceEvents } = JSON.parse(readFileSync(file, 'utf8'));
const nodes = new Map(), whole = new Map(), alone = new Map();
const nameOf = ({ callFrame }) => `${callFrame.functionName || '(anonymous)'} ${
  (callFrame.url ?? '').split('/').slice(-2).join('/').split('?')[0]}:${callFrame.lineNumber + 1}`;
const chunks = traceEvents.filter((event) => event.name === 'ProfileChunk')
  .sort((one, two) => one.ts - two.ts);
let calls = 0, wasIn = false, total = 0;
for (const { id, args } of chunks) {
  const { cpuProfile, timeDeltas } = args.data;
  for (const node of cpuProfile?.nodes ?? []) nodes.set(`${id}:${node.id}`, node);
  (cpuProfile?.samples ?? []).forEach((sample, index) => {
    const stack = [];
    for (let at = nodes.get(`${id}:${sample}`); at; at = nodes.get(`${id}:${at.parent}`)) {
      stack.push(nameOf(at));
    }
    const depth = stack.findIndex((name) => name.startsWith(wanted));
    if (depth < 0) {
      if (!/^\(program\)|^\(garbage/.test(stack[0] ?? '')) wasIn = false;
      return;
    }
    if (!wasIn) calls++;
    wasIn = true;
    const ms = (timeDeltas[index + 1] ?? 0) / 1000;
    total += ms;
    alone.set(stack[0], (alone.get(stack[0]) ?? 0) + ms);
    for (const name of new Set(stack.slice(0, depth))) whole.set(name, (whole.get(name) ?? 0) + ms);
  });
}
const top = (map) => [...map].sort((one, two) => two[1] - one[1]).slice(0, Number(rows))
  .map(([name, ms]) => `${ms.toFixed(1).padStart(8)}  ${name}`).join('\n');
console.log(`${wanted}: ${total.toFixed(0)} ms in about ${calls} calls\nwith calls\n${top(whole)}`
  + `\nalone\n${top(alone)}`);
