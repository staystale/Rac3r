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
// (the textures as plain bytes: what is in them over the strips is summed at the end)
const SIDE = 1024, textures = [];
let bound = null;
const calls = {
  createTexture: () => {
    textures.push({ bytes: null, each: 0 });
    return textures.at(-1);
  },
  bindTexture: (_, texture) => { bound = texture; },
  texSubImage2D: (...values) => {
    const [, , left, top, width, height, , , pixels] = values;
    const each = values[6] === 'RED' ? 1 : values[6] === 'RGB' ? 3 : 4;
    bound.bytes ??= new Uint8Array(SIDE * SIDE * each);
    bound.each = each;
    for (let row = 0; row < height; row++) {
      bound.bytes.set(pixels.subarray(row * width * each, (row + 1) * width * each),
        ((top + row) * SIDE + left) * each);
    }
  },
  getProgramParameter: () => true, getShaderParameter: () => true,
};
const webgl = new Proxy({}, { get: (_, key) => calls[key]
  ?? (/^[A-Z]/.test(String(key)) ? key : () => ({})) });
/** Adds what the textures hold over a box to the sum. */
function sumOf({ x0, x1, y0, y1 }) {
  const slot = (cell) => ((cell % SIDE) + SIDE) % SIDE;
  for (const { bytes, each } of textures) if (bytes) for (let row = y0 * 2; row < y1 * 2; row++) {
    const line = Buffer.alloc((x1 - x0) * 2 * each);
    for (let col = x0 * 2; col < x1 * 2; col++) for (let way = 0; way < each; way++) {
      line[(col - x0 * 2) * each + way] = bytes[(slot(row) * SIDE + slot(col)) * each + way];
    }
    hash.update(line);
  }
}
for (const id of process.argv.slice(2).length ? process.argv.slice(2)
  : ['thruston', 'yasmarina', 'dongington']) {
  L.setLevel(id);
  // (SLOW=1: every point asked the long way, to compare the sums)
  if (process.env.SLOW) L.LEVEL.roadside = () => 0;
  textures.length = 0;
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
    sumOf(box);
  }
}
console.log('cells', hash.digest('hex').slice(0, 16));
