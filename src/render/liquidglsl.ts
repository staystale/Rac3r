// render/liquidglsl.ts - THE FOUR LIQUIDS IN THE FIELD'S SHADER (render/glfield.ts): one look table
// for water, oil, fuel and milk (render/coverlooks.ts); returns GLSL for the fragment shader.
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
// how much of a liquid shows in a square a tyre thinned
const float THIN_SHOW = 0.5;
// the liquid a field kind is (water 1, oil 5, fuel 7, milk 8; thinned 12 .. 15), or -1
int liquidOf(int kind) {
  if (kind >= 12) return kind - 12;
  return kind == 1 ? 0 : kind == 5 ? 1 : kind == 7 ? 2 : kind == 8 ? 3 : -1;
}`;
}
