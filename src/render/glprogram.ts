// The shader program builder every GPU layer shares (glground.ts, glpaint.ts, glshade.ts,
// glfield.ts), and the GLSL they share for wet ground.

/**
 * Compiles and links a WebGL2 shader program.
 * @param webgl the WebGL2 context
 * @param vertex the vertex shader source
 * @param fragment the fragment shader source
 * @param label what the program is, for the error message
 * @returns the program
 */
export function buildProgram(webgl: WebGL2RenderingContext, vertex: string, fragment: string,
    label: string) {
  const program = webgl.createProgram()!;
  for (const [kind, source] of [[webgl.VERTEX_SHADER, vertex], [webgl.FRAGMENT_SHADER, fragment]] as
      const) {
    const shader = webgl.createShader(kind)!;
    webgl.shaderSource(shader, source);
    webgl.compileShader(shader);
    if (!webgl.getShaderParameter(shader, webgl.COMPILE_STATUS)) {
      throw new Error(label + ' shader: ' + webgl.getShaderInfoLog(shader));
    }
    webgl.attachShader(program, shader);
  }
  webgl.linkProgram(program);
  if (!webgl.getProgramParameter(program, webgl.LINK_STATUS)) {
    throw new Error(label + ' program: ' + webgl.getProgramInfoLog(program));
  }
  return program;
}

// WET GROUND (weather): wet ground reads DARKER and a little COOLER - water on asphalt, grass and
// dirt takes their light and dulls their colour. At full wetness a colour keeps 1 - WET_DARK of
// its light and moves WET_COOL of the way to a cool grey of the same brightness. Shared by the
// ground shaders (glground.ts tiles, glpaint.ts floor and zones);
// `wet` 0 leaves every colour exactly as it was.
const WET_DARK = 0.3, WET_COOL = 0.25;
const WET_GREY = [0.88, 0.96, 1.1];

/** The GLSL of the wet ground: a `wet` uniform (0..1) and `wetten(colour)`. */
export const WET_GLSL = `
uniform float wet;   // 0 dry .. 1 soaked (weather.ts)
vec4 wetten(vec4 shade) {
  if (wet <= 0.0) return shade;
  float luma = dot(shade.rgb, vec3(0.299, 0.587, 0.114));
  vec3 cool = mix(shade.rgb, luma * vec3(${WET_GREY.join(', ')}), ${WET_COOL} * wet);
  return vec4(cool * (1.0 - ${WET_DARK} * wet), shade.a);
}`;

/**
 * Uploads a block of 8-bit texels (bytes as they are: no premultiplying, tight rows).
 * @param webgl the WebGL2 context
 * @param tex the texture
 * @param format RED or RG
 * @param left the block's first column
 * @param top the block's first row
 * @param width its width
 * @param height its height
 * @param pixels its bytes
 */
export function uploadBytes(webgl: WebGL2RenderingContext, tex: WebGLTexture, format: number,
  left: number, top: number, width: number, height: number, pixels: Uint8Array) {
  webgl.bindTexture(webgl.TEXTURE_2D, tex);
  webgl.pixelStorei(webgl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  webgl.pixelStorei(webgl.UNPACK_ALIGNMENT, 1);
  webgl.texSubImage2D(webgl.TEXTURE_2D, 0, left, top, width, height, format, webgl.UNSIGNED_BYTE,
    pixels);
  webgl.pixelStorei(webgl.UNPACK_ALIGNMENT, 4);
  webgl.pixelStorei(webgl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
}

/**
 * A texture of the grid's size, one or two 8-bit channels, nearest filtered.
 * @param webgl the WebGL2 context
 * @param channels 1 (R) or 2 (RG)
 * @param fill the starting value of every byte
 * @param side its squares a side
 * @returns the texture
 */
export function gridTexture(webgl: WebGL2RenderingContext, channels: 1 | 2 | 3,
  fill: number, side: number) {
  const tex = webgl.createTexture()!;
  const [internal, format] = channels === 1 ? [webgl.R8, webgl.RED]
    : channels === 2 ? [webgl.RG8, webgl.RG] : [webgl.RGB8, webgl.RGB];
  webgl.bindTexture(webgl.TEXTURE_2D, tex);
  webgl.pixelStorei(webgl.UNPACK_ALIGNMENT, 1);
  webgl.texImage2D(webgl.TEXTURE_2D, 0, internal, side, side, 0, format, webgl.UNSIGNED_BYTE,
    new Uint8Array(side * side * channels).fill(fill));
  for (const param of [webgl.TEXTURE_MIN_FILTER, webgl.TEXTURE_MAG_FILTER]) {
    webgl.texParameteri(webgl.TEXTURE_2D, param, webgl.NEAREST);
  }
  webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_WRAP_S, webgl.CLAMP_TO_EDGE);
  webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_WRAP_T, webgl.CLAMP_TO_EDGE);
  return tex;
}
