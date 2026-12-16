// crestsigns.mjs - the SEVERE crests and dips of every level's road (world/crestsigns.ts severeSpots,
// the one rule), and the boards ?crestsign=1 lays for them. node tools/crestsigns.mjs [levelId ...] [--speed=km/h]
import * as L from '../src/lab.ts';
import { menuCatOf } from '../src/world/levels/category.ts';
import { SIGNED_CATS, courseEndOf, roadHeights, severeSpots, signsFor, SIGN_SPEED_MPS } from '../src/world/crestsigns.ts';

const speedArg = process.argv.find((arg) => arg.startsWith('--speed='));
const speed = speedArg ? Number(speedArg.slice(8)) / 3.6 : SIGN_SPEED_MPS;
const only = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
let none = [];
for (const lv of L.LEVELS) {
  if (only.length && !only.includes(lv.id)) continue;
  if (!only.length && !SIGNED_CATS.has(menuCatOf(lv))) continue;
  L.setLevel(lv.id);
  const sub = L.LEVEL.subtrack;
  if (!sub || L.LEVEL._hw) { none.push(`${lv.id} (${sub ? 'streamed road' : 'no road'})`); continue; }
  const heights = roadHeights(sub, courseEndOf(L.LEVEL, sub));
  const spots = severeSpots(heights, speed, false);
  const signs = signsFor(sub, spots, L.LEVEL.props || [], L.LEVEL.cones || [], false);
  const range = Math.max(...heights) - Math.min(...heights);
  if (!spots.length) { none.push(`${lv.id} (relief ${range.toFixed(1)} m)`); continue; }
  console.log(`${lv.id.padEnd(18)} ${spots.length} spots, ${signs.length} signs, relief ${range.toFixed(1)} m: `
    + spots.map((spot) => spot.kind === 'crest' ? `crest ${spot.at.toFixed(0)} m ${spot.value.toFixed(2)} s up ${spot.upM.toFixed(2)} m`
      : `dip ${spot.at.toFixed(0)} m load ${spot.value.toFixed(2)}`).join(' | '));
}
console.log(`NOTHING QUALIFIES at ${(speed * 3.6).toFixed(0)} km/h: ${none.join(', ')}`);
