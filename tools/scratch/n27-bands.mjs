// lists every class band key with its car count and stock kW/t spread (n27-events)
const E = await import('../../src/story/events.ts');
const L = await import('../../src/story/eventladder.ts');
const { CAR_CLASSES } = await import('../../src/carclass.ts');
for (const c of CAR_CLASSES) {
  const key = L.bandKeyOf(c);
  const ev = { id: 'x', bands: [key], roadCars: undefined };
  const raw = E.rawPoolOf(ev), pool = E.poolOf(ev);
  const kw = raw.map(E.kwPerTonneOf).filter((v) => v !== null).sort((a, b) => a - b);
  console.log(key, '| type', c.type, '| raw', raw.length, 'pool', pool.length,
    '| kw/t', kw.length ? Math.round(kw[0]) + '-' + Math.round(kw[kw.length - 1]) : '-');
}
