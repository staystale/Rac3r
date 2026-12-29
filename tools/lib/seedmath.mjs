// seedmath.mjs - node --import tools/lib/seedmath.mjs: a seeded Math.random from before any module
// loads (RSEED=n, default 1), and a fixed clock (Date.now, performance.now step by call), so a tool run
// repeats to the last digit. Tools only: no game code changes for it.
let state = (Number(process.env.RSEED) || 1) >>> 0;
Math.random = () => {
  state = (state + 0x6d2b79f5) >>> 0;
  let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
};
let tick = 0;
const BASE_MS = 1.7e12;
Date.now = () => BASE_MS + tick++;
performance.now = () => tick++;
