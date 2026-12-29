// _warmerwear.mjs - each tyre's working window against the warmer's three heats: how much faster it
// wears at that heat on dry tarmac (physics/tyrewear.ts: + 1 per 25 C over the window's top).
// node tools/scratch/_warmerwear.mjs
import { TYRES } from '../../src/cars.ts';
import { WARMER_HEATS } from '../../src/story/save.ts';
console.log('tyre'.padEnd(26), 'window     wear at ' + WARMER_HEATS.join(' / '));
for (const tyre of Object.values(TYRES)) {
  const [low, high] = tyre.opt ?? [];
  if (high === undefined) { console.log(String(tyre.id ?? tyre.name).padEnd(26), 'no window of its own'); continue; }
  console.log(String(tyre.name ?? tyre.id).padEnd(26), `${low}-${high}`.padEnd(10),
    WARMER_HEATS.map((heat) => 'x' + (1 + Math.max(0, heat - high) / 25).toFixed(2)).join(' / '));
}
