// _nookprobe3.mjs: the ground height round (X, Y) on Nitrous Nook, as a grid, metres (steepground.ts reads it).
// node tools/scratch/_nookprobe3.mjs X Y [halfM] [stepM]
import * as L from '../../src/lab.ts';
import { heightAt } from '../../src/world/terrain.ts';
const [px, py, half = 4, step = 1] = process.argv.slice(2).map(Number);
L.setLevel('nitrousnook');
for (let y = py - half; y <= py + half + 1e-6; y += step) {
  let row = (y).toFixed(1).padStart(7) + ' |';
  for (let x = px - half; x <= px + half + 1e-6; x += step) row += heightAt(x, y).toFixed(2).padStart(7);
  console.log(row);
}
