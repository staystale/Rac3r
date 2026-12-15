// cp-hockbuild.mjs - builds the Hockenheem level in node and prints its basics
process.env.HOCKENHEIM = '1';
const L = await import('../../src/lab.ts');
const t0 = Date.now();
L.setLevel('hockenheim');
const lv = L.LEVEL;
console.log('built', Date.now() - t0, 'ms; lap', lv.subtrack.totalDist.toFixed(0), 'spawn', JSON.stringify(lv.spawn));
console.log('barriers', lv.barriers?.length, 'props', lv.props?.length, 'keys', Object.keys(lv).join(' ').slice(0, 300));
