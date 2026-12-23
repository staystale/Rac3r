// soundsilence.mjs - THE SILENCE CHECK (browser; run it on the PC): loads the game page with the
// switch (default ?soundvariants=1; SILENCE_QUERY overrides) and asks the game's own audio code, in
// an offline context, whether every sound the tables name really plays:
//   1 every key of every list (the crash tiers and their variants, the parts' tiers, every material's
//     layer keys, companions and rare extras, every roadfx file incl. variantsMore) is in the manifest,
//     is DECODED by the game's loader and has a peak over 0;
//   2 every hittable kind (crashmaterials.ts CRASH_MATERIAL, the loose, tyre and thud kinds) is hit
//     through the game's playCrashes at 3 sizes, 40 times each: each hit must log its crash tier, and
//     the layer when the kind's material has recordings (a rail only for a glancing hit); the
//     recordings seen are listed; a hit that logs fewer sounds than expected is a GAP;
//   3 the bank's load state (anything but 'ready' silences every crash).
// SILENCE_BREAK=file,file serves those files EMPTY (a body a tunnel dropped): the bank must still
// be ready and every kind must still sound (the broken files are the only 'not decoded' gaps).
// Prints the gaps; exit 1 when there is one.  node tools/soundsilence.mjs
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const query = process.env.SILENCE_QUERY ?? 'soundvariants=1';
const srv = await startServer();
const browser = await launchBrowser();
let report;
try {
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(String(err).slice(0, 160)));
  const broken = (process.env.SILENCE_BREAK ?? '').split(',').filter(Boolean);
  for (const name of broken) {
    await page.route('**/' + name, (route) => route.fulfill({ status: 200, body: '' }));
  }
  await gotoGame(page, srv.url + '/?menu=1&guide=0&' + query);
  report = await page.evaluate(async () => {
    const load = (name) => import('/src/' + name + '.ts');
    const [table, mats, crash, samples] = await Promise.all(['crashtable', 'crashmaterials',
      'audiocrash', 'audiosamples'].map(load));
    const ctx = new OfflineAudioContext(1, 22050, 22050);
    await crash.loadCrashBank(ctx);
    const bank = crash.crashBankDebug();
    const gaps = [], rows = [];
    const files = bank.files;
    const needKey = (what, name) => {
      const found = files[name];
      if (!found) gaps.push(`${what}: ${name} not decoded (not in the manifest or the load failed)`);
      else if (!(found[1] > 0)) gaps.push(`${what}: ${name} decodes to silence`);
    };
    if (bank.state !== 'ready') gaps.push('crash bank state is ' + bank.state + ' (every crash silent)');
    // 1: every key
    for (const tier of table.CRASH_TIERS) {
      for (const key of table.crashKeysOf(tier.key)) needKey('tier ' + tier.name, 'crash:' + key);
    }
    for (const key of table.crashKeysOf(table.CRASH_TYRE.key)) needKey('tyre', 'crash:' + key);
    needKey('scrape', 'crash:' + table.CRASH_SCRAPE.key);
    for (const [name, tier] of Object.entries(table.PART_TIERS)) needKey('part ' + name, 'crash:' + tier.key);
    for (const [material, spec] of Object.entries(mats.MATERIAL_LAYER)) {
      for (const key of [...spec.keys, ...(spec.plus ?? []), ...(spec.rare ? [spec.rare.key] : [])]) {
        needKey('layer ' + material, 'layer:' + key);
      }
    }
    const manifest = await samples.fetchManifest('assets/sound/');
    const roadFiles = [];
    const walk = (value) => {
      if (typeof value === 'string') roadFiles.push(value);
      else if (value && typeof value === 'object') Object.values(value).forEach(walk);
    };
    walk(manifest.roadfx);
    for (const rel of roadFiles.filter((one) => one.endsWith('.wav'))) {
      try {
        const buffer = await samples.grabSound(ctx, 'assets/sound/', rel);
        const data = buffer.getChannelData(0);
        let peak = 0;
        for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
        if (!(peak > 0) || !(buffer.duration > 0)) gaps.push('road ' + rel + ' is silent');
      } catch (err) { gaps.push('road ' + rel + ' failed to decode: ' + String(err).slice(0, 80)); }
    }
    // 2: every kind through the game's own playCrashes
    const kinds = new Set([...Object.keys(mats.CRASH_MATERIAL), ...mats.CRASH_LOOSE_KINDS,
      ...table.CRASH_TYRE.kinds, ...table.SOUND_LEVELS.thudKinds]);
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    for (const kind of [...kinds].sort()) {
      const material = mats.materialOf(kind, 10);
      const spec = material === 'none' ? null : mats.MATERIAL_LAYER[material];
      const isLoose = mats.CRASH_LOOSE_KINDS.has(kind);
      const isTyre = table.CRASH_TYRE.kinds.includes(kind);
      const seen = new Set();
      let shortfalls = 0;
      for (const glancing of material === 'rail' ? [false, true] : [false]) {
        for (const size of [3, 8, 14]) {
          for (let draw = 0; draw < 40; draw++) {
            crash.CRASH_LOG.splice(0);
            // (a loose object's sound is its own layer event; a barrier or solid is a hit)
            const event = isLoose && spec ? { size, kind: null, isWheelHit: false, layer: material,
              isOwn: true, distanceM: 0, tag: '#1' }
              : { size, kind, isWheelHit: false, isOwn: true, distanceM: 0,
                glance: glancing ? { intoMs: 3, alongMs: 25 } : { intoMs: 20, alongMs: 2 } };
            crash.playCrashes(ctx, gain, gain, [event]);
            for (const entry of crash.CRASH_LOG) seen.add(entry.key);
            const wantTier = !(isLoose && spec) && !isTyre ? 1 : isTyre ? 1 : 0;
            const wantLayer = spec && spec.keys.length && !(material === 'rail' && !glancing) ? 1 : 0;
            const wantLayerFromHit = !isLoose && wantLayer;
            const want = (isLoose && spec ? 0 : wantTier) + (isLoose && spec ? wantLayer
              : wantLayerFromHit);
            if (crash.CRASH_LOG.length < want) shortfalls++;
            if (crash.CRASH_LOG.some((entry) => !(entry.level > 0))) shortfalls++;
          }
        }
      }
      const noOwn = !spec || !spec.keys.length;
      rows.push({ kind, material, keys: [...seen].sort().join(' '), shortfalls,
        note: noOwn && !isTyre && !table.SOUND_LEVELS.thudKinds.includes(kind) ? 'no own layer' : '' });
      if (shortfalls) gaps.push(`kind ${kind} (${material}): ${shortfalls} of 120 hits logged fewer sounds than expected`);
    }
    return { gaps, rows, state: bank.state, decoded: Object.keys(files).length, query: location.search };
  });
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }

console.log('page', report.query, '| crash bank', report.state, '|', report.decoded, 'files decoded');
for (const row of report.rows) {
  console.log(row.kind.padEnd(14), row.material.padEnd(10), String(row.shortfalls).padStart(3),
    row.note.padEnd(14), row.keys);
}
const expected = (process.env.SILENCE_BREAK ?? '').split(',').filter(Boolean)
  .map((name) => name.replace(/^rec-crash-/, '').replace(/\.wav$/, ''));
const gaps = report.gaps.filter((gap) => !(gap.includes('not decoded')
  && expected.some((name) => gap.includes(name))));
console.log(gaps.length ? '\nGAPS (' + gaps.length + '):\n' + gaps.join('\n') : '\n0 gaps'
  + (report.gaps.length ? ' (' + report.gaps.length + ' broken files left out on purpose)' : ''));
process.exit(gaps.length ? 1 : 0);
