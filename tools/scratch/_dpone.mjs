// _dpone.mjs: one pan run with gains from env JSON G, trace on: G='{"kb":1}' R=25 AD=12 node _dpone.mjs
const { GAINS } = await import('../../src/ai/driftControl.ts');
Object.assign(GAINS, JSON.parse(process.env.G || '{}'));
process.env.TRACE ??= '1';
const { pan } = await import('./_driftsweep.mjs');
const r = await pan({ R: Number(process.env.R ?? 25), secs: Number(process.env.SECS ?? 20), angle: Number(process.env.ANGLE ?? 0.6), skill: Number(process.env.SKILL ?? 1), car: process.env.CAR || 'drift-s13' });
console.log(JSON.stringify(r));
