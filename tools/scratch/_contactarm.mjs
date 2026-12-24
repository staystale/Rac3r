// _contactarm.mjs - WHERE A HIT LANDS (scratch): contact.ts turns two cars from the point halfway
// between their centres. Each case: the turn both get (deg/s) against the turn from the middle of the
// real overlap, and how far out the point is. node tools/scratch/_contactarm.mjs
import { carContact, CAR_E } from '../../src/contact.ts';
const DEG = 180 / Math.PI;
const box = (len, wid, mass, xPos, yPos, headingDeg, speed) => ({ x: xPos, y: yPos, heading: headingDeg / DEG,
  vx: Math.cos(headingDeg / DEG) * speed, vy: Math.sin(headingDeg / DEG) * speed, yawRate: 0, spec: { len, wid, mass } });
const corners = (car) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([along, side]) => {
  const lon = along * car.spec.len * 0.48, lat = side * car.spec.wid * 0.48, cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  return [car.x + lon * cos - lat * sin, car.y + lon * sin + lat * cos]; });
/** The middle of the two boxes' overlap (one clipped by the other). */
function overlapMiddle(first, second) {
  let poly = corners(first); const clip = corners(second);
  for (let edge = 0; edge < 4; edge++) { const [ax, ay] = clip[edge], [bx, by] = clip[(edge + 1) % 4], out = [];
    const side = ([px, py]) => (bx - ax) * (py - ay) - (by - ay) * (px - ax);
    poly.forEach((now, i) => { const next = poly[(i + 1) % poly.length], one = side(now), two = side(next);
      if (one >= 0) out.push(now);
      if (one * two < 0) { const share = one / (one - two); out.push([now[0] + (next[0] - now[0]) * share, now[1] + (next[1] - now[1]) * share]); } });
    poly = out; if (!poly.length) return null; }
  return poly.reduce(([sx, sy], [px, py]) => [sx + px / poly.length, sy + py / poly.length], [0, 0]); }
/** The turn each gets from a jolt along n at a point. */
function turns(first, second, nx, ny, [px, py]) {
  const inert = (car) => car.spec.mass * (car.spec.len ** 2 + car.spec.wid ** 2) / 12;
  const armA = (px - first.x) * ny - (py - first.y) * nx, armB = (px - second.x) * ny - (py - second.y) * nx;
  const closing = (second.vx - first.vx) * nx + (second.vy - first.vy) * ny;
  const jolt = -(1 + CAR_E) * closing / (1 / first.spec.mass + 1 / second.spec.mass + armA ** 2 / inert(first) + armB ** 2 / inert(second));
  return [-armA * jolt / inert(first) * DEG, armB * jolt / inert(second) * DEG, jolt]; }
const CAR = [4.3, 1.8, 1300], RIG = [13.6, 2.55, 20000];
const CASES = {
  'straight shunt, 5 m/s': [box(...CAR, -4.1, 0, 0, 25), box(...CAR, 0, 0, 0, 20)],
  'shunt, half a car to the side': [box(...CAR, -4.1, 0.9, 0, 25), box(...CAR, 0, 0, 0, 20)],
  'T-bone on the rear wheel, 8 m/s': [box(...CAR, -1.4, -2.85, 90, 8), box(...CAR, 0, 0, 0, 0)],
  'T-bone on the middle, 8 m/s': [box(...CAR, 0, -2.85, 90, 8), box(...CAR, 0, 0, 0, 0)],
  'nose into rear quarter at 20 deg': [box(...CAR, -2.7, -1.9, 20, 25), box(...CAR, 0, 0, 0, 20)],
  'side rub along a car, nose at its tail': [{ ...box(...CAR, -2, -1.68, 0, 25), vy: 1.5 }, box(...CAR, 0, 0, 0, 25)],
  'side of a lorry, at its tail': [{ ...box(...CAR, -4.5, -2.05, 0, 25), vy: 2 }, box(...RIG, 0, 0, 0, 25)],
  'side of a lorry, at its middle': [{ ...box(...CAR, 0, -2.05, 0, 25), vy: 2 }, box(...RIG, 0, 0, 0, 25)],
};
for (const [name, [first, second]] of Object.entries(CASES)) {
  const middle = overlapMiddle(first, second); if (!middle) { console.log(name, 'apart'); continue; }
  const one = structuredClone(first), two = structuredClone(second), at = [first.x, first.y]; carContact(one, two);
  const pushX = at[0] - one.x, pushY = at[1] - one.y, size = Math.hypot(pushX, pushY), nx = pushX / size, ny = pushY / size;
  const real = turns(first, second, nx, ny, middle), used = [(first.x + second.x) / 2, (first.y + second.y) / 2];
  console.log(name.padEnd(40), 'turn now', (one.yawRate * DEG).toFixed(0).padStart(5), (two.yawRate * DEG).toFixed(0).padStart(5),
    '| from the real point', real[0].toFixed(0).padStart(5), real[1].toFixed(0).padStart(5), '| point out by', Math.hypot(used[0] - middle[0], used[1] - middle[1]).toFixed(1), 'm');
}
