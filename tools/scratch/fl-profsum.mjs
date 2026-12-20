// fl-profsum.mjs - READS a CDP profile kept by tools/profile.mjs (PROFILE_OUT=<file>): the self time split
// into areas (render / sim / ai / audio / world / game / hud / gc / native / idle) by the file of each function,
// then the top self and top inclusive src functions, with their share of the BUSY time (idle left out).
// node tools/scratch/fl-profsum.mjs <profile.json> [top 18]
import { readFileSync } from 'node:fs';

const file = process.argv[2];
const top = Number(process.argv[3] || 18);
const profile = JSON.parse(readFileSync(file, 'utf8'));
const byId = new Map(profile.nodes.map((node) => [node.id, node]));
const parent = new Map();
for (const node of profile.nodes) for (const child of node.children || []) parent.set(child, node.id);
const selfMs = new Map();
profile.samples.forEach((id, i) => selfMs.set(id, (selfMs.get(id) || 0) + (profile.timeDeltas[i] || 0) / 1000));

/** The area of a function by its file. */
function areaOf(frame) {
  const name = frame.functionName;
  const url = frame.url.replace(/^.*\/src\//, 'src/');
  if (name === '(garbage collector)') return 'gc';
  if (name === '(idle)') return 'idle';
  if (name === '(program)' || name === '(root)') return 'program';
  if (!url.startsWith('src/')) return url ? 'other-js' : 'native';
  if (/^src\/(render|ui\/(report|gpu))/.test(url) || /^src\/(renderer|ground|tiles|shade)/.test(url)) return 'render';
  if (/^src\/audio/.test(url)) return 'audio';
  if (/^src\/ai\//.test(url) || /^src\/game\/ai/.test(url)) return 'ai';
  if (/^src\/(physics|vehicle|contact|damage|roll|cones|tyre)/.test(url)) return 'sim';
  if (/^src\/hud/.test(url)) return 'hud';
  if (/^src\/world/.test(url)) return 'world';
  if (/^src\/highway/.test(url)) return 'highway';
  if (/^src\/game/.test(url)) return 'game';
  return 'src-other:' + url.split('/').slice(0, 2).join('/');
}
const label = (node) => `${node.callFrame.functionName || '(anon)'} ${node.callFrame.url.replace(/^.*\/src\//, 'src/')}:${node.callFrame.lineNumber + 1}`;
const area = new Map();
const self = new Map();
const total = new Map();
let all = 0;
let idle = 0;
for (const [id, ms] of selfMs) {
  const node = byId.get(id);
  const kind = areaOf(node.callFrame);
  area.set(kind, (area.get(kind) || 0) + ms);
  all += ms;
  if (kind === 'idle') { idle += ms; continue; }
  self.set(label(node), (self.get(label(node)) || 0) + ms);
  const seen = new Set();
  for (let at = id; at != null; at = parent.get(at)) {
    const key = label(byId.get(at));
    if (!seen.has(key)) { seen.add(key); total.set(key, (total.get(key) || 0) + ms); }
  }
}
const busy = all - idle;
console.log(`profile ${file}: ${all.toFixed(0)} ms sampled, idle ${idle.toFixed(0)} ms, busy ${busy.toFixed(0)} ms (${(100 * busy / all).toFixed(0)} % of the wall time)`);
console.log('AREA (self time, % of busy):');
for (const [kind, ms] of [...area].filter((row) => row[0] !== 'idle').sort((a, b) => b[1] - a[1])) console.log(`  ${(100 * ms / busy).toFixed(1).padStart(5)} %  ${ms.toFixed(0).padStart(6)} ms  ${kind}`);
const print = (map, title) => {
  console.log(title);
  for (const [key, ms] of [...map].sort((a, b) => b[1] - a[1]).slice(0, top)) console.log(`  ${(100 * ms / busy).toFixed(1).padStart(5)} %  ${key}`);
};
print(self, 'TOP SELF (% of busy):');
print(new Map([...total].filter((row) => row[0].includes('src/'))), 'TOP INCLUSIVE, src functions (% of busy):');
