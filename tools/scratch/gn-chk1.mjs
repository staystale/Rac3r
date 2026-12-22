process.env.MONTREAL='1';
const t0=Date.now();
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { buildLevel } = await import('../../src/world/load.ts');
const lv = buildLevel(LEVELS.find(l=>l.id==='montreal'));
console.log('built ms',Date.now()-t0,'lap',lv.subtrack.totalDist.toFixed(1),'start',lv.start, 'covers',lv.covers?.length, 'barriers',lv.barriers.length,'props',lv.props.length);
process.exit(0);
