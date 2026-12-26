// _wxfind.mjs - clock moments for the rain-in-a-race pictures: A dry then drizzle then rain,
// B rain that stops (two wet hours before, dry after).
process.env.WORLDWEATHER='1';process.env.STORY='1';process.env.FINERWEATHER='1';
const { finerKindAt } = await import('../../src/world/finerweather.ts');
const wet = (k) => ['rain', 'heavy'].includes(k), dry = (k) => ['dry', 'hot', 'superhot'].includes(k);
let a = 0, b = 0;
for (let h = 24 * 8; h < 24 * 28 * 3 && (a < 3 || b < 3); h++) {
  const k = (i) => finerKindAt(h + i);
  if (a < 3 && dry(k(-2)) && dry(k(-1)) && k(0) === 'drizzle' && wet(k(1)) && h % 24 >= 8 && h % 24 <= 17) {
    a++; console.log('A', 'hour', h, 'T0', h * 3600 - 1440, [-2, -1, 0, 1, 2].map((i) => k(i)).join(' '));
  }
  if (b < 3 && wet(k(-3)) && wet(k(-2)) && wet(k(-1)) && dry(k(0)) && dry(k(1)) && h % 24 >= 8 && h % 24 <= 17) {
    b++; console.log('B', 'hour', h, 'T0', h * 3600 - 1440, [-3, -2, -1, 0, 1, 2].map((i) => k(i)).join(' '));
  }
}
