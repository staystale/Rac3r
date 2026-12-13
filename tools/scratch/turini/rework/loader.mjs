// loader.mjs - node resolve hook: with TURINI_ROAD_FILE set, 'levels/venues/turini.ts' resolves to that file
// (scratch only: lets the real buildTurini/fitClimbRoad run on a reshaped road without touching src/).
export async function resolve(specifier, context, next) {
  if (process.env.TURINI_ROAD_FILE && /venues\/turini\.ts$/.test(specifier)) return { url: new URL('file:///' + process.env.TURINI_ROAD_FILE.replace(/\\/g, '/')).href, shortCircuit: true };
  return next(specifier, context);
}
