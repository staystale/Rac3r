// _n70heat.mjs - the tyre check's section 7 figures (seconds to 110 C and 260 C, burnout and drift) for the five
// failing cars, on whatever commit is checked out (to find when each started to fail). node tools/scratch/_n70heat.mjs
import { existsSync } from 'node:fs';
const has = (n) => existsSync(new URL('../../src/' + n + '.ts', import.meta.url)) ? 'ts' : 'js';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS, setAidsDefault } = await import(`../../src/vehicle.${has('vehicle')}`);
const { SURFACES } = await import(`../../src/lab.${has('lab')}`);
if (setAidsDefault) setAidsDefault(false);
const times = (id, ctl, pin, v0, secs) => {
  const c = makeCar(id); reset(c, 0, 0, 0); if (v0) c.vx = v0; const hit = { 65: Infinity, 110: Infinity, 260: Infinity };
  for (let i = 0; i < secs / PHYSICS_STEP_SECONDS; i++) { c.surface = SURFACES.tarmac; if (pin) { c.vx = 0; c.vy = 0; } step(c, ctl(c), PHYSICS_STEP_SECONDS);
    const T = Math.max(...c.tyreT), tt = (i + 1) * PHYSICS_STEP_SECONDS; for (const k in hit) if (hit[k] === Infinity && T >= +k) hit[k] = tt; }
  return hit;
};
const s = (v) => (v === Infinity ? 'never' : v.toFixed(1));
const burn = () => ({ steer: 0, throttle: 1, brake: 0 }), drift = () => ({ steer: 0.35, throttle: 1, brake: 0 });
const b = times('hatch-rwd', burn, true, 0, 90), d = times('hatch-rwd', drift, false, 12, 90);
const out = [`hatch burnout 110:${s(b[110])} 260:${s(b[260])} | hatch drift 65:${s(d[65])} 110:${s(d[110])} 260:${s(d[260])}`];
for (const id of ['muscle-rwd', 'track-rwd', 'naffcar']) { const x = times(id, drift, false, 12, 80); out.push(`${id} drift 110:${s(x[110])} 260:${s(x[260])}`); }
console.log(out.join(' | '));
