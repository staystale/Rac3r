// _fysignaljudge.mjs - the soft signal judge on scripted drives (no browser): node tools/scratch/_fysignaljudge.mjs
const { newSignalState, stepSignals } = await import('../../src/missions/signals.ts');
const spot = { id: 'r', step: 4, at: [17, -3], side: -1, how: 'near', what: 'LEAVING THE ROUNDABOUT (2ND EXIT)' };
// a car driven toward the place from 70 m out (2 m/s steps of 0.1 s); `ind(t, x)` gives the lamp
function drive(ind) {
  const st = newSignalState(); let lamp = 0;
  for (let i = 0; i <= 400; i++) {
    const t = i * 0.1, x = -53 + t * 2 * 3.5;   // 7 m/s
    lamp = ind(t, x, lamp);
    stepSignals(st, [spot], { t, indicator: lamp, x, y: -3, speedMps: 7, stepIndex: x > 60 ? 5 : 4, hillPhase: 0, hillX: 0, hillY: 0 });
  }
  return `faults ${JSON.stringify(st.faults)} advice ${JSON.stringify(st.advice)}`;
}
console.log('none          ', drive(() => 0));
console.log('left at 30 m, off by 5 m before', drive((t, x) => (x > -30 && x < 5 ? -1 : 0)));
console.log('left cancelled mid-roundabout  ', drive((t, x) => (x > -10 && x < 8 ? -1 : 0)));
console.log('right only on approach         ', drive((t, x) => (x > -50 && x < -10 ? 1 : 0)));
console.log('left late, after the place     ', drive((t, x) => (x > 17 ? -1 : 0)));
