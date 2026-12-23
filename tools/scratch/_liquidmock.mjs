// _liquidmock.mjs - MOCK + TIMING of three ways to draw and store a spilled liquid, on its own
// WebGL2 page (not the game): the four liquids' real looks (render/coverlooks.ts) over a stepped
// grey road, a spill and a driven lane with two tyre tracks cleared.
//   A  today: one 1.5 m cell = 9 squares of 0.5 m, drawn as hard squares with a rim
//   B  the same cells, the shader blends a cell-resolution presence texture with its own linear
//      filter and cuts it at one level (round blobs, the cells' store unchanged)
//   C  a 0.5 m store (one byte a square), same linear cut (a tyre clears a 0.5 m strip)
// OUT=<folder> node tools/scratch/_liquidmock.mjs     prints ms a frame at 2532x1170 (phone 3x)
import fs from 'node:fs';
import { launchBrowser } from '../lib/browser.mjs';
import { OIL_LOOK, WATER_LOOK, FUEL_LOOK, MILK_LOOK, glslList } from '../../src/render/coverlooks.ts';

const out = process.env.OUT || '.';
fs.mkdirSync(out, { recursive: true });
const L = (look) => `vec3(${glslList(look.body)}), vec3(${glslList(look.sheen)}), vec4(${glslList(look.rim)}), ${glslList([look.sheenShare])}, ${glslList([look.alpha])}, ${glslList([look.thickAlpha])}`;
const looks = [WATER_LOOK, OIL_LOOK, FUEL_LOOK, MILK_LOOK].map((look) => `Look(${L(look)})`).join(',\n  ');
const HTML = `<!doctype html><body style="margin:0;background:#222"><div id=sheet></div><script>
const LOOKS = \`${looks}\`;
const SQ = 0.5, PPM = 20;                 // square, m; pixels a metre in the pictures
const CW = 21, CH = 10, W = CW * 3, H = CH * 3;   // world in cells and squares
const VERT = '#version 300 es\\nvoid main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(c*2.-1.,0.,1.);}';
const HEAD = \`#version 300 es
precision highp float; precision highp int;
uniform vec2 res; uniform float ppm; uniform float world; uniform vec2 offs;
uniform highp sampler2D maskTex;   // per square: 0 none, 1..4 the liquid (nearest)
uniform highp sampler2D presTex;   // B: per cell presence, C: per square amount (linear)
out vec4 colour;
struct Look { vec3 body; vec3 sheen; vec4 rim; float share; float alpha; float thick; };
Look LK[4] = Look[4](\${LOOKS});
const float SQ = 0.5;
float h21(ivec2 p){ uint x=uint(p.x*73856093)^uint(p.y*19349663); x=x*747796405u+2891336453u; return float((x^(x>>16u))&1023u)/1023.; }
int codeAt(ivec2 s){ if(s.x<0||s.y<0||s.x>=\${W}||s.y>=\${H}) return 0; return int(texelFetch(maskTex,s,0).r*255.+.5); }
vec4 lookOf(int code, bool rim, ivec2 sq, float thick){
  Look l = LK[code-1];
  float sheen = fract(float(sq.x+sq.y)*0.083)<0.12?1.:0.;
  float streak = code==1?0.:(fract(float(sq.x+sq.y)*0.027)<0.1?1.:0.);
  if(rim) return l.rim;
  return vec4(mix(l.body,l.sheen,max(sheen,streak)*l.share), l.alpha + l.thick*thick);
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y);
  vec2 m = px/ppm + offs;                 // world metres
  ivec2 sq = ivec2(floor(m/SQ));
  float g = 0.30 + 0.05*(h21(sq/2)-0.5)*2.0 + (((sq.x/3+sq.y/3)&1)==0?0.012:0.);
  vec4 road = vec4(vec3(g),1.);
  vec4 look = vec4(0.);
\`;
const FRAG = {
A: HEAD + \`
  int c = codeAt(sq);
  if(c>0){
    bool rim = codeAt(sq+ivec2(1,0))==0||codeAt(sq-ivec2(1,0))==0||codeAt(sq+ivec2(0,1))==0||codeAt(sq-ivec2(0,1))==0;
    look = lookOf(c, rim, sq, 0.5);
  }
  colour = vec4(mix(road.rgb, look.rgb, look.a), 1.);
}\`,
B: HEAD + \`
  vec2 uv = m/(SQ*3.)/vec2(\${CW}.,\${CH}.);
  float f = texture(presTex, uv).r;
  if(f>0.5){
    int c = 0;
    ivec2 base = ivec2(floor(m/(SQ*3.) - 0.5));
    for(int dy=0;dy<2;dy++) for(int dx=0;dx<2;dx++){ ivec2 q=base+ivec2(dx,dy); if(q.x>=0&&q.y>=0&&q.x<\${CW}&&q.y<\${CH}) c=max(c,int(texelFetch(maskTex,q,0).r*255.+.5)); }
    if(c>0){ look = lookOf(c, f<0.62, sq, 0.5); look.a *= smoothstep(0.5,0.53,f); }
  }
  colour = vec4(mix(road.rgb, look.rgb, look.a), 1.);
}\`,
C: HEAD + \`
  vec2 uv = m/SQ/vec2(\${W}.,\${H}.);
  float f = texture(presTex, uv).r;
  if(f>0.5){
    int c = 0;
    for(int dy=-1;dy<=1&&c==0;dy++) for(int dx=-1;dx<=1&&c==0;dx++) c=codeAt(sq+ivec2(dx,dy));
    if(c>0){ look = lookOf(c, f<0.7, sq, 0.5); look.a *= smoothstep(0.5,0.53,f); }
  }
  colour = vec4(mix(road.rgb, look.rgb, look.a), 1.);
}\`};
let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
// the scene as cells: 1 = liquid. a spill (random cells round a point, a few spread ahead), a lane
// 12 x 8 cells with two tyre tracks cleared along it
function scene() {
  const cells = new Uint8Array(CW * CH);
  for (let i = 0; i < 8; i++) {
    const a = rnd() * 6.283, r = rnd() * 2.6;
    const x = Math.round(4 + Math.cos(a) * r), y = Math.round(4.5 + Math.sin(a) * r);
    cells[y * CW + x] = 1;
    if (rnd() < 0.4 && x + 1 < CW) cells[y * CW + x + 1] = 1;
  }
  for (let y = 1; y <= 8; y++) for (let x = 9; x <= 20; x++) cells[y * CW + x] = 1;
  const tracks = [3, 6];
  for (const row of tracks) for (let x = 9; x <= 16; x++) cells[row * CW + x] = 0;
  return cells;
}
// the same scene at 0.5 m: each liquid cell fills its 3 x 3 squares; a tyre track clears only the
// wheel's own 0.5 m strip (the middle square row of the track's cell row)
function squaresOf(cells) {
  const sq = new Uint8Array(W * H);
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (cells[y * CW + x])
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) sq[(y * 3 + j) * W + x * 3 + i] = 1;
  for (const row of [3, 6]) for (let x = 9; x <= 16; x++) for (let i = 0; i < 3; i++) {
    sq[(row * 3 + 1) * W + x * 3 + i] = 0;
  }
  return sq;
}
function tex(gl, w, h, data, linear) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, data);
  const f = linear ? gl.LINEAR : gl.NEAREST;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function make(canvas, variant, kindCode, cells) {
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG[variant]]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  const sq = variant === 'C' ? squaresOf(cells) : null;
  const cellRes = variant === 'B', mw = cellRes ? CW : W, mh = cellRes ? CH : H;
  const mask = new Uint8Array(mw * mh);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    const on = variant === 'C' ? sq[y * W + x] : variant === 'A' ? cells[Math.floor(y / 3) * CW + Math.floor(x / 3)] : cells[y * CW + x];
    mask[y * mw + x] = on ? kindCode : 0;
  }
  gl.activeTexture(gl.TEXTURE0); tex(gl, mw, mh, mask, false);
  gl.activeTexture(gl.TEXTURE1);
  if (variant === 'C') tex(gl, W, H, sq.map((v) => v * 255), true); else tex(gl, CW, CH, cells.map((v) => v * 255), true);
  gl.uniform1i(gl.getUniformLocation(prog, 'maskTex'), 0); gl.uniform1i(gl.getUniformLocation(prog, 'presTex'), 1);
  return { gl, prog };
}
function draw(o, canvas, ppm, offs) {
  const { gl, prog } = o;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(gl.getUniformLocation(prog, 'res'), canvas.width, canvas.height);
  gl.uniform1f(gl.getUniformLocation(prog, 'ppm'), ppm);
  gl.uniform2f(gl.getUniformLocation(prog, 'offs'), offs[0], offs[1]);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const GLC = document.createElement('canvas');   // one GL context for everything
window.sheet = () => {
  const root = document.getElementById('sheet'); root.style.cssText = 'display:grid;grid-template-columns:repeat(4,auto)';
  const cells = scene(), w = Math.round(CW * 1.5 * PPM), h = Math.round(CH * 1.5 * PPM);
  for (const v of ['A', 'B', 'C']) for (let k = 1; k <= 4; k++) {
    GLC.width = w; GLC.height = h;
    draw(make(GLC, v, k, cells), GLC, PPM, [0, 0]);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(GLC, 0, 0);
    root.appendChild(c);
  }
};
// timing: liquid over every square (the worst case); 30 draws then one pixel read (the read waits
// for the GPU), five times; the median of those, ms a frame
window.time = (variant, width = 2532, height = 1170) => {
  GLC.width = width; GLC.height = height;
  const o = make(GLC, variant, 2, new Uint8Array(CW * CH).fill(1));
  const px = Math.max(width, height) / (CW * 1.5), per = [], pixel = new Uint8Array(4);
  for (let batch = 0; batch < 8; batch++) {
    const t0 = performance.now();
    for (let n = 0; n < 30; n++) draw(o, GLC, px, [0, 0]);
    o.gl.readPixels(0, 0, 1, 1, o.gl.RGBA, o.gl.UNSIGNED_BYTE, pixel);
    if (batch >= 2) per.push((performance.now() - t0) / 30);
  }
  per.sort((x, y) => x - y);
  const info = o.gl.getExtension('WEBGL_debug_renderer_info');
  return { variant, size: width + 'x' + height, msPerFrame: +per[3].toFixed(3), gpu: info ? o.gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '?' };
};
</script>`;
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 1700, height: 1000 } });
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await page.setContent(HTML);
  await page.evaluate(() => window.sheet());
  const png = await page.screenshot({ path: `${out}/mock-sheet-ABC-x-water-oil-fuel-milk.png`, fullPage: true });
  if (process.env.EMIT) console.log(`PNG mock-sheet-ABC-x-water-oil-fuel-milk.png ${png.toString('base64')}`);
  for (const [w, h] of [[2532, 1170], [1170, 2532]]) {
    for (const v of ['A', 'B', 'C']) console.log(JSON.stringify(await page.evaluate(([x, a, b]) => window.time(x, a, b), [v, w, h])));
  }
} finally { await browser.close(); }
process.exit(0);
