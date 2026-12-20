// fh-slopes.mjs - which levels have slopes: the share of ground (4 m grid over the floor) steeper
// than 2 %, 5 % and 10 % (smooth height, 3 m baseline), and the steepest 99th percentile.
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { addHighwayLevel } from '../../src/highway.ts';
import { heightAt } from '../../src/world/terrain.ts';
import { FX0, FX1, FY0, FY1 } from '../../src/world/bounds.ts';
addStageLevels(); addHighwayLevel();
for (const lv of L.LEVELS) {
  L.setLevel(lv.id);
  const grads = [];
  const x0 = Math.max(FX0, -1500), x1 = Math.min(FX1, 1500), y0 = Math.max(FY0, -1500), y1 = Math.min(FY1, 1500);
  const stepM = Math.max(4, Math.ceil(Math.max(x1 - x0, y1 - y0) / 400));
  for (let x = x0; x < x1; x += stepM) for (let y = y0; y < y1; y += stepM) {
    grads.push(Math.hypot((heightAt(x + 1.5, y) - heightAt(x - 1.5, y)) / 3, (heightAt(x, y + 1.5) - heightAt(x, y - 1.5)) / 3));
  }
  grads.sort((a, b) => a - b);
  const share = (limit) => (100 * grads.filter((g) => g > limit).length / grads.length).toFixed(1);
  console.log(lv.id.padEnd(28) + ' >2% ' + share(0.02).padStart(5) + '  >5% ' + share(0.05).padStart(5) + '  >10% '
    + share(0.10).padStart(5) + '  p99 ' + grads[Math.floor(grads.length * 0.99)].toFixed(3) + '  max ' + grads[grads.length - 1].toFixed(2));
}
process.exit(0);
