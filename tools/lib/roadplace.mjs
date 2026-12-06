// roadplace.mjs - puts the player's car on the test track for the road-sound tools
// (tools/roadsfxcheck.mjs, tools/roadsfxdemo.mjs): on the main straight, in the gravel box, on the
// grass verge, along turn 1's apex kerb - heading along, at a speed.

/**
 * Places the car (page side, via page.evaluate).
 * @param {import('playwright').Page} page the game page
 * @param {number[] | string} where [x, y, heading], or 'grass' / 'kerb'
 * @param {number} speed m/s along the heading
 * @returns {Promise<{x: number, y: number, id: string}>} where it stands and the ground there
 */
export function placeCar(page, where, speed) {
  return page.evaluate(async ([spot, metres]) => {
    const car = window.__game.car;
    let [x, y, heading] = Array.isArray(spot) ? spot : [0, 0, 0];
    const wear = await import('/src/world/wear.ts');
    if (spot === 'grass') {   // the nearest grass off the main straight, heading along it
      [x, y, heading] = [-60, -60, 0];
      for (let dy = 0; dy < 60; dy++) {
        if (wear.groundAt(-60, -95 + dy).surface.id.startsWith('grass')) { y = -95 + dy + 4; break; }
      }
    }
    if (spot === 'kerb') {   // along turn 1's apex kerb: the subtrack's point at its distance
      const { LEVEL } = await import('/src/world/state.ts');
      const sub = LEVEL.subtrack, kerb = sub.curvedKerbs[0];
      const pts = sub.pts, mid = pts.findIndex((pt) => pt.dist >= kerb.startDist + 8);
      const here = pts[mid], next = pts[mid + 1], sgn = kerb.side === 'left' ? 1 : -1;
      const off = sub.width / 2 + kerb.width / 2;
      x = here.x + sgn * here.nx * off; y = here.y + sgn * here.ny * off;
      heading = Math.atan2(next.y - here.y, next.x - here.x);
    }
    car.x = x; car.y = y; car.heading = heading; car.yawRate = 0; car.delta = 0;
    car.vx = Math.cos(heading) * metres; car.vy = Math.sin(heading) * metres;
    return { x, y, id: wear.groundAt(x, y).surface.id };
  }, [where, speed]);
}
