// render/liquidglsl.ts - THE FOUR LIQUIDS IN THE FIELD'S SHADER (render/glfield.ts): one look table
// for water, oil, fuel and milk (render/coverlooks.ts), and with ?oneliquid the round pool a
// tyre-made liquid cell is drawn as. Each returns GLSL source to put in the fragment shader.
import { LIQUID_LOOKS, glslList } from "./coverlooks.ts";
import { FIX } from "../core/fixes.ts";

/**
 * The four liquids' colours of one kind as a GLSL vector list.
 * @param type the GLSL type, vec3 or vec4
 * @param field the look's colour: body, sheen or rim
 * @returns "vecN(..), vecN(..), ..."
 */
const liquidVecs = (type: 'vec3' | 'vec4', field: 'body' | 'sheen' | 'rim'): string =>
  LIQUID_LOOKS.map((look) => `${type}(${glslList(look[field])})`).join(', ');

/**
 * The look table of the four liquids and the index of a field kind in it.
 * @returns GLSL
 */
export function liquidLooksGlsl(): string {
  return `// the four liquids' looks, one branch: water, oil, fuel, milk (render/coverlooks.ts); the
// diagonal streaks lie on all four with ?oneliquid, on the three spills as before without it
const float WATER_STREAK = ${FIX.oneliquid ? '1.0' : '0.0'};
const vec3 LIQUID_BODY[4] = vec3[4](${liquidVecs('vec3', 'body')});
const vec3 LIQUID_SHEEN[4] = vec3[4](${liquidVecs('vec3', 'sheen')});
const vec4 LIQUID_RIM[4] = vec4[4](${liquidVecs('vec4', 'rim')});
const float LIQUID_SHARE[4] = float[4](${glslList(LIQUID_LOOKS.map((look) => look.sheenShare))});
const float LIQUID_ALPHA[4] = float[4](${glslList(LIQUID_LOOKS.map((look) => look.alpha))});
const float LIQUID_THICK[4] = float[4](${glslList(LIQUID_LOOKS.map((look) => look.thickAlpha))});
const float LIQUID_STREAK[4] = float[4](WATER_STREAK, 1.0, 1.0, 1.0);
// the liquid a field kind is (water 1, oil 5, fuel 7, milk 8), or -1
int liquidOf(int kind) {
  return kind == 1 ? 0 : kind == 5 ? 1 : kind == 7 ? 2 : kind == 8 ? 3 : -1;
}`;
}

/**
 * The pool shape of a tyre-made liquid cell (?oneliquid; else a function the shader never calls).
 * @param cellSq squares to a wear cell side
 * @param codes the mask codes of water, oil, fuel and milk cells
 * @returns GLSL
 */
export function poolGlsl(
  cellSq: number, codes: { water: number; oil: number; fuel: number; milk: number },
): string {
  return `// ROUND POOLS (?oneliquid): a tyre-made liquid cell is drawn as a pool, not a block of
// squares: the four cells' middle squares nearest a pixel (a cell is CELL squares) weigh in by
// bilinear share, and the pool is where their sum passes one half - round corners, pools that
// join, the cells and their store unchanged
const bool ROUND = ${FIX.oneliquid};
const float ROUND_RIM = 0.62;
const int CELL = ${cellSq};
// the liquid a square's mask code is (1 water, 5 oil, 7 fuel, 8 milk), or 0
int liquidAt(ivec2 square) {
  int code = int(texelFetch(maskTex, slotOf(square), 0).r * 255.0 + 0.5);
  return code == ${codes.water} ? 1 : code == ${codes.oil} ? 5 : code == ${codes.fuel} ? 7
    : code == ${codes.milk} ? 8 : 0;
}
// the pool kind nearest a point and its field (square: the pixel's square, inSq: the place in it)
int liquidBlob(ivec2 square, vec2 inSq, out float field) {
  ivec2 cellOf = ivec2(floor(vec2(square) / float(CELL)));
  vec2 local = (vec2(square - cellOf * CELL) + inSq) / float(CELL) - 0.5;
  ivec2 base = cellOf + ivec2(floor(local));
  vec2 share = local - floor(local);
  field = 0.0;
  int kind = 0;
  float best = 0.0;
  for (int i = 0; i < 4; i++) {
    ivec2 at = ivec2(i & 1, i >> 1);
    int liquid = liquidAt((base + at) * CELL + CELL / 2);
    if (liquid == 0) continue;
    vec2 mix2 = vec2(at.x == 1 ? share.x : 1.0 - share.x, at.y == 1 ? share.y : 1.0 - share.y);
    float weight = mix2.x * mix2.y;
    field += weight;
    if (weight > best) { best = weight; kind = liquid; }
  }
  return kind;
}`;
}
