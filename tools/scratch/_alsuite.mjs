// _alsuite.mjs - the ?airework table: circuits (aifieldcheck, 6 cars) over many seeds, then the rally stages one car at a
// time. One process tree, prints the tables of _aisteerfield.mjs and _aisteerstage.mjs and Spikes Peak's split.
// AIREWORK=1 AI_EDGE=1.5 SEEDS=1,2,3 node tools/scratch/_alsuite.mjs      (SEEDS default: 12; STAGE_SEEDS: 6)
import { execFileSync } from 'node:child_process';
const seeds = process.env.SEEDS || '7,3,11,5,19,23,2,13,17,29,31,37', stageSeeds = process.env.STAGE_SEEDS || '7,3,11,5,19,23';
const run = (args, env = {}) => execFileSync('node', args, { env: { ...process.env, ...env }, maxBuffer: 1e8, encoding: 'utf8' });
console.log(`AIREWORK=${process.env.AIREWORK || 0} AI_EDGE=${process.env.AI_EDGE || '-'} seeds ${seeds}`);
const circuits = 'thruston:hatch-rwd,pembreezy:hatch-rwd,pembreezyrx:rally-4x4,dongington:hatch-rwd,naffcar:naffcar';
console.log(run(['tools/scratch/_aisteerfield.mjs', '2', '3', seeds], { LEVELS: circuits, PAR: process.env.PAR || '6' }));
for (const lv of ['stage-pen-y-cowpatt', 'gen-forest-medium-mixed-1001'])
  console.log(run(['--import', './tools/scratch/_seedrandom.mjs', 'tools/scratch/_aisteerstage.mjs', lv, 'rally-4x4', '2', stageSeeds]).split('\n').slice(-2)[0]);
const split = [];
for (const s of stageSeeds.split(',')) split.push(run(['--import', './tools/scratch/_seedrandom.mjs', 'tools/scratch/_alstage.mjs', 'spikes-peak', 'rally-4x4', '2', s], { RANDOM_SEED: s }).split('\n').filter((l) => l.startsWith('SUMMARY'))[0]);
console.log(split.join('\n'));
