// n61-chunkbench.mjs - what one 8 m chunk of the hill shading and of the lying water costs on the
// countryside, in node, with a WebGL that does nothing; and the sum of all the shading cells.
// node tools/scratch/n61-chunkbench.mjs [level ...]
globalThis.location ??= { search: '?openedge=1&flylook=1&flyhand=1&flysharp=1&flyfields=1&flywarm=1&flyjoin=1&landscape=1' + (process.env.OFF ? '' : '&flyworld=1') };
const L = await import('../../src/lab.ts');
const { createGlShade } = await import('../../src/render/glshade.ts');
const { createGlField } = await import('../../src/render/glfield.ts');
const { isCountryOn } = await import('../../src/world/countryside.ts');
const { createHash } = await import('node:crypto');

const hash = createHash('sha1');
const webgl = new Proxy({}, { get: (_, key) => {
  if (key === 'getProgramParameter' || key === 'getShaderParameter') return () => true;
  if (key === 'texSubImage2D') return (...values) => hash.update(values.at(-1));
  return /^[A-Z]/.test(String(key)) ? 1 : () => ({});
} });
for (const id of process.argv.slice(2).length ? process.argv.slice(2)
  : ['thruston', 'yasmarina', 'dongington']) {
  L.setLevel(L.LEVELS.find((level) => level.id === id));
  const shade = createGlShade(webgl), field = createGlField(webgl);
  for (const top of [-1000, -1200, -1400]) {
    const box = { x0: -75, x1: 75, y0: top, y1: top + 199 };
    let began = performance.now();
    while (!shade.warm(box));
    const shadeMs = performance.now() - began;
    began = performance.now();
    while (field.warm(box));
    console.log(`${id}: country ${isCountryOn()}; a strip's 150 x 200 m: shade ${
      shadeMs.toFixed(0)} ms, field ${(performance.now() - began).toFixed(0)} ms`);
  }
}
console.log('cells', hash.digest('hex').slice(0, 16));
