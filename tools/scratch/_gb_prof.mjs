// _gb_prof.mjs - WHERE THE START'S CPU GOES between the bundle's arrival and window.__game, as the
// phone loads the page (the bundle; the automation flag hidden), CPU x4, 10 Mbps / 50 ms, the owner's
// link switches. A V8 trace of the page: the bundle's compile (v8.compile), its EvaluateScript, the
// other long tasks, and the sampling profiler's self time by function.
// node tools/scratch/_gb_prof.mjs     env: CPU (4), NODATA=1 (the bundle with the venue data emptied)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { emptyVenuesBundle } from './_gb_nodata.mjs';
import { gzipSync } from 'node:zlib';

const FULL = 'story=1&storyhub=1&storybank=1&storymoney=1&flylive=1&flogger=1&licacc=1&hwnonum=1'
  + '&sponsorboards=1&testgrounds2=1&wideline=1&albertpark=1&indcancel=1&compassfinish=1&tracks=1'
  + '&linevary=1&hwcards=1&tcmissions2=1&tcexaminer=1&tclayout4=1&dakarvoice=1&pitsall=1'
  + '&interlagos=1&redbullring=1&imola=1&zandvoort=1&montreal=1&raceownstats=1&fluidcool=1'
  + '&saltsplit=1&stagesigns=1&trackdressing=1&tyrebrand=1&fieldbase=1&soundvariants=1'
  + '&codriverreact=1';
const server = await startServer();
await fetch(`${server.url}/__bundle.js`).then((res) => res.arrayBuffer());
const browser = await launchBrowser({ args: ['--disable-blink-features=AutomationControlled',
  '--disable-gpu'] });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  if (process.env.NODATA) {
    const zipped = gzipSync(await emptyVenuesBundle(process.cwd()));
    await page.route('**/__bundle.js', (route) => route.fulfill({ status: 200,
      headers: { 'content-type': 'text/javascript', 'content-encoding': 'gzip' }, body: zipped }));
  }
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.CPU || 4) });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 50,
    downloadThroughput: 1250000, uploadThroughput: 1250000 });
  page.on('pageerror', (err) => console.log('PAGEERROR', String(err.stack || err).slice(0, 600)));
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 2000 });
  const events = [];
  cdp.on('Tracing.dataCollected', (ev) => events.push(...ev.value));
  await cdp.send('Tracing.start', { transferMode: 'ReportEvents',
    categories: 'devtools.timeline,v8,disabled-by-default-v8.compile' });
  await cdp.send('Profiler.start');
  const start = Date.now();
  await page.goto(`${server.url}/?touch=1&${FULL}`, { waitUntil: 'commit' });
  await page.waitForFunction('window.__game', null, { timeout: Number(process.env.WAIT_MS || 120000), polling: 250 });
  const gameMs = Date.now() - start;
  const { profile } = await cdp.send('Profiler.stop');
  const done = new Promise((resolve) => cdp.once('Tracing.tracingComplete', resolve));
  await cdp.send('Tracing.end');
  await done;
  const sum = (name) => events.filter((ev) => ev.name === name && ev.ph === 'X')
    .reduce((total, ev) => total + ev.dur / 1000, 0);
  console.log('gameMs', gameMs);
  for (const name of ['v8.compile', 'V8.CompileCode', 'v8.parseOnBackground', 'EvaluateScript',
    'FunctionCall', 'MinorGC', 'MajorGC', 'V8.GC_MC_BACKGROUND_MARKING', 'FireAnimationFrame'])
    console.log(name, Math.round(sum(name)), 'ms');
  const big = events.filter((ev) => ev.ph === 'X' && ev.dur > 300000
    && ['EvaluateScript', 'FunctionCall', 'v8.compile', 'RunTask'].includes(ev.name))
    .map((ev) => [ev.name, Math.round(ev.dur / 1000), ev.args?.data?.url?.split('/').pop()
      || ev.args?.data?.functionName || ''])
    .sort((one, two) => two[1] - one[1]).slice(0, 12);
  console.log('LONG', JSON.stringify(big));
  const self = new Map();
  const byId = new Map(profile.nodes.map((node) => [node.id, node]));
  profile.samples.forEach((id, index) => {
    const frame = byId.get(id).callFrame;
    const key = frame.functionName || '(anon)' + ':' + (frame.url || '').split('/').pop()
      + ':' + frame.lineNumber;
    self.set(key, (self.get(key) || 0) + (profile.timeDeltas[index] || 0) / 1000);
  });
  console.log('SELF', JSON.stringify([...self].sort((one, two) => two[1] - one[1]).slice(0, 25)
    .map(([key, ms]) => [key, Math.round(ms)])));
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
