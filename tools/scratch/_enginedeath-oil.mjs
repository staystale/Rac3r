// _enginedeath-oil.mjs - THE OIL LIGHT DOES NOT HURRY THE SEIZE (?oillight): the same car with an oil
// leak stepped by the engine file as it was before ?enginedeath / ?oillight (BEFORE: the base
// commit's physics/engineheat.ts, saved beside it as zzbefore_engineheat.ts for the run) and as it
// is now (AFTER). Per leak rate it prints every 10 s the oil, the seize clock, whether it has seized
// and the oil light (before; after with the switch off and on), and fails if seizeT, the oil or the
// second it seizes differ.
// git show <base>:src/physics/engineheat.ts > src/physics/zzbefore_engineheat.ts
// node tools/scratch/_enginedeath-oil.mjs        (then delete the copy)
import * as L from '../../src/lab.ts';
import * as before from '../../src/physics/zzbefore_engineheat.ts';
import * as after from '../../src/physics/engineheat.ts';

L.setLevel('crash-bench');
const DT = 1 / 120;
// the leak rates: oil lost a second (the fastest the game allows, a sump crack's slowest)
const LEAKS = [1 / 30, 1 / 120];
/** A bare car for the engine file. */
function carOf() {
  return { x: 0, y: 0, vx: 20, vy: 0, heading: 0, rpm: 3000, throttleUsed: 0.5,
    spec: { redline: 6500, len: 4, wid: 1.8, id: 'hatch-rwd' } };
}
let failed = false;
for (const leak of LEAKS) {
  const old = carOf(), now = carOf();
  before.engineInit(old);
  after.engineInit(now);
  old.oilLeak = leak;
  now.oilLeak = leak;
  let seizedOld = -1, seizedNow = -1, worst = 0, lightOld = -1, lightOn = -1;
  console.log(`leak ${leak.toFixed(4)} /s\n   t(s)  oilBefore oilAfter  seizeBefore seizeAfter`
    + '  seized B/A    light before  after off/on');
  for (let tick = 0; tick <= 160 / DT; tick++) {
    const time = tick * DT;
    before.stepEngine(old, DT);
    after.stepEngine(now, DT);
    worst = Math.max(worst, Math.abs(old.seizeT - now.seizeT), Math.abs(old.engOil - now.engOil));
    if (old.engSeized && seizedOld < 0) seizedOld = time;
    if (now.engSeized && seizedNow < 0) seizedNow = time;
    const before0 = before.engineLights(old).oil, off = after.engineLights(now).oil;
    const on = after.engineLights(now, true).oil;
    if (before0 > 0 && lightOld < 0) lightOld = time;
    if (on > 0 && lightOn < 0) lightOn = time;
    if (tick % (10 / DT) === 0 && time <= 150) {
      console.log(`${time.toFixed(0).padStart(6)}  ${old.engOil.toFixed(3).padStart(8)} `
        + `${now.engOil.toFixed(3).padStart(8)}  ${old.seizeT.toFixed(2).padStart(10)} `
        + `${now.seizeT.toFixed(2).padStart(10)}  ${String(old.engSeized).padStart(5)}/${now.engSeized}`
        + `       ${before0}        ${off}/${on}`);
    }
  }
  console.log(`seized at: before ${seizedOld.toFixed(2)} s, after ${seizedNow.toFixed(2)} s; oil light `
    + `first on: before ${lightOld.toFixed(2)} s, after with ?oillight ${lightOn.toFixed(2)} s; `
    + `largest seizeT / oil difference ${worst}`);
  if (seizedOld !== seizedNow || worst !== 0) failed = true;
}
console.log(failed ? 'DIFFERENT' : 'SAME seize timing');
process.exitCode = failed ? 1 : 0;
