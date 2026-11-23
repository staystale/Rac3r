// _shadertime.mjs - HOW LONG THE GAME WAITS ON ITS SHADERS at start-up (scratch, measure only; for
// a machine with a real GPU): the page opened RUNS times on the Lab and on Spa, the WebGL2 calls
// that wait for a compile or a link (getShaderParameter COMPILE_STATUS, getProgramParameter
// LINK_STATUS) timed in the page, with the GPU's own name and whether KHR_parallel_shader_compile
// is there - so "compile the shaders together" can be weighed before it is built.
// node tools/scratch/_shadertime.mjs   (env RUNS 5, HEADED 1: a visible window, the real GPU;
// CPU 1: a CPU throttle)
import { startServer, launchBrowser } from '../lib/browser.mjs';

const RUNS = +(process.env.RUNS || 5), CPU = +(process.env.CPU || 1);
const server = await startServer();
const browser = await launchBrowser({ headless: process.env.HEADED !== '1',
  args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  for (const level of ['lab', 'spa']) {
    for (let run = 0; run < RUNS; run++) {
      const context = await browser.newContext({ viewport: { width: 844, height: 390 } });
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
      await page.addInitScript(() => {
        const proto = WebGL2RenderingContext.prototype;
        const times = (window.__shaderWait = { compiles: 0, compileMs: 0, links: 0, linkMs: 0 });
        const shaderParam = proto.getShaderParameter, programParam = proto.getProgramParameter;
        proto.getShaderParameter = function wrappedShader(shader, name) {
          const began = performance.now(), out = shaderParam.call(this, shader, name);
          if (name === this.COMPILE_STATUS) {
            times.compiles++;
            times.compileMs += performance.now() - began;
          }
          return out;
        };
        proto.getProgramParameter = function wrappedProgram(program, name) {
          const began = performance.now(), out = programParam.call(this, program, name);
          if (name === this.LINK_STATUS) {
            times.links++;
            times.linkMs += performance.now() - began;
          }
          return out;
        };
      });
      const began = Date.now();
      await page.goto(`${server.url}/?pc=1&guide=0&menu=0&noaudio=1&level=${level}`);
      await page.waitForFunction((id) => window.__game?.level?.id === id, level,
        { timeout: 120000, polling: 50 });
      const loadMs = Date.now() - began;
      await page.waitForTimeout(1500);
      const got = await page.evaluate(() => {
        const probe = document.createElement('canvas').getContext('webgl2');
        const info = probe && probe.getExtension('WEBGL_debug_renderer_info');
        return { ...window.__shaderWait,
          gpu: info ? probe.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown',
          parallel: !!(probe && probe.getExtension('KHR_parallel_shader_compile')) };
      });
      console.log(level.padEnd(5), `run ${run}`, `load ${loadMs} ms`, `compiles ${got.compiles}`
        + ` waiting ${got.compileMs.toFixed(1)} ms`, `links ${got.links} waiting`
        + ` ${got.linkMs.toFixed(1)} ms`, `parallel ${got.parallel}`, `| ${got.gpu}`);
      await context.close();
    }
  }
} finally {
  await browser.close();
  server.stop();
}
