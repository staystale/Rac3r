// _buildab.mjs - A LEVEL'S BUILD IN THE BROWSER, timed alone (scratch; ?venuegrid): the page
// loaded once on the Lab at a CPU throttle, then each level's build (world/load.ts setLevel, the
// venue's scenery and the bushes) timed with performance.now() round it - no page load, no
// drawing in the time. Each level built REPEATS times (put back to its stub between, as the memory
// budget does) in one page per switch state, the states alternated; the first build a page is cold.
// node tools/scratch/_buildab.mjs level ...   (env CPU 4, REPEATS 3, QUERY_ON "venuegrid=1")
import { startServer, launchBrowser } from '../lib/browser.mjs';

const levels = process.argv.slice(2);
const CPU = +(process.env.CPU || 4), REPEATS = +(process.env.REPEATS || 3);
const QUERY_ON = process.env.QUERY_ON || 'venuegrid=1';
const server = await startServer();
const browser = await launchBrowser();

/**
 * Times each level's build in one page.
 * @param {string} query the page's switches
 * @returns {Promise<Record<string, number[]>>} ms per level, one a repeat
 */
async function timeBuilds(query) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 } });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await page.goto(`${server.url}/?pc=1&guide=0&menu=0&noaudio=1&bundle=0&level=lab&${query}`);
  await page.waitForFunction(() => window.__game?.level?.id === 'lab', null, { timeout: 120000 });
  const out = {};
  for (let repeat = 0; repeat < REPEATS; repeat++) {
    for (const id of levels) {
      const ms = await page.evaluate(async (levelId) => {
        const load = await import('/src/world/load.ts');
        const lab = await import('/src/lab.ts');
        const level = lab.LEVELS.find((entry) => entry.id === levelId);
        // (built afresh each time: put back to its unbuilt stub, as core/memorybudget.ts does)
        window.__stubs ||= {};
        if (level._build && !window.__stubs[levelId]) window.__stubs[levelId] = { ...level };
        if (!level._build) {
          // (built before its stub was seen - by the menu's pictures: not timed)
          if (!window.__stubs[levelId]) return -1;
          for (const key of Object.keys(level)) delete level[key];
          Object.assign(level, window.__stubs[levelId]);
        }
        const began = performance.now();
        load.setLevel(levelId);
        const took = performance.now() - began;
        load.setLevel('lab');
        return took;
      }, id);
      (out[id] ||= []).push(Math.round(ms));
    }
  }
  await context.close();
  return out;
}

try {
  const results = { off: {}, on: {} };
  for (let round = 0; round < 2; round++) {
    for (const [state, query] of [['off', 'x=1'], ['on', QUERY_ON]]) {
      const got = await timeBuilds(query);
      for (const [id, list] of Object.entries(got)) (results[state][id] ||= []).push(...list);
    }
  }
  const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
  for (const id of levels) {
    const off = results.off[id], on = results.on[id];
    console.log(id.padEnd(20), 'off', off.join(' '), '| on', on.join(' '), '| median',
      median(off), '->', median(on), `${Math.round((median(on) / median(off) - 1) * 100)} %`);
  }
} finally {
  await browser.close();
  server.stop();
}
