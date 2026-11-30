// _upgradeicons.mjs - THE UPGRADES SCREEN'S STAT ICONS (placeholders until the owner supplies his
// own): 24 x 24 pixel maps scaled x4 to 96 px (as the pit icons, assets/pit, drawn at 48), each
// with a black outline and a soft ember glow like the owner's pit icons. Writes assets/upgrades/.
// node tools/scratch/_upgradeicons.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { encodePng } from '../lib/png.mjs';

// the colours a map's letters stand for (the menu palette's)
const INKS = {
  d: [74, 79, 88], m: [138, 145, 156], l: [201, 204, 212], w: [242, 242, 238],
  o: [255, 122, 42], O: [255, 74, 26], r: [200, 20, 28], y: [242, 197, 26], b: [110, 58, 28],
  B: [53, 196, 255], g: [63, 163, 77],
};
// px a map pixel is drawn, the icon's size
const SCALE = 4, SIZE = 96;

const ICONS = {
  // an engine block: the ember rocker cover, the head, the block's bores, the sump, a pulley
  engine: [
    '........................',
    '........................',
    '.......oooooooooooo.....',
    '......oyoooooooooooyo...',
    '......oooooooooooooooo..',
    '.....llllllllllllllllll.',
    '.....mmmmmmmmmmmmmmmmmm.',
    '..ll.mddmmddmmddmmddmmm.',
    '.lmml.mddmmddmmddmmddmm.',
    '.lmdml.mmmmmmmmmmmmmmmm.',
    '.lmdml.mddmmddmmddmmddm.',
    '.lmml.mmmmmmmmmmmmmmmmm.',
    '..ll..mmmmmmmmmmmmmmmmm.',
    '......mddddddddddddddddm',
    '......ddddddddddddddddd.',
    '.......ddddddddddddddd..',
    '........ddddddddddddd...',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
  ],
  // a gear wheel on its driveshaft
  drivetrain: [
    '........................',
    '..........mm............',
    '.......mm.mm.mm.........',
    '.......mmmmmmmm.........',
    '.....mmmllllllmmm.......',
    '....mmlllllllllllmm.....',
    '.....mllldddddlllm......',
    '...mmmlldd....ddllmmm...',
    '...mmmlld......dllmmm...',
    '.....lld..oooo..dll.....',
    '.....lld..oyyo..dllm....',
    '.....lld..oyyo..dllm....',
    '...mmmld..oooo..dllmmm..',
    '...mmmlld......dllmmm...',
    '.....mlldd....ddllm.....',
    '.....mmllldddddllmm.....',
    '....mmlllllllllllmm.....',
    '.......mmmmmmmmmm.......',
    '.......mm.mm.mm.........',
    '..........mm............',
    '...........oo...........',
    '...........oo...........',
    '..........oooo..........',
    '...........oo...........',
  ],
  // a coil spring over its ember damper
  suspension: [
    '........................',
    '........mmmmmmmm........',
    '........dddddddd........',
    '......llllllllllll......',
    '.......mm......ll.......',
    '........mm....ll........',
    '......llllllllllll......',
    '.......mm.oo...ll.......',
    '........mmoo..ll........',
    '......llllllllllll......',
    '.......mm.oo...ll.......',
    '........mmoo..ll........',
    '......llllllllllll......',
    '.......mm.oo...ll.......',
    '........mmoo..ll........',
    '......llllllllllll......',
    '..........oo............',
    '.........oooo...........',
    '........mmmmmmmm........',
    '........dddddddd........',
    '...........dd...........',
    '..........dddd..........',
    '........................',
    '........................',
  ],
  // a car's shell from the side with its roll cage's bars inside
  body: [
    '........................',
    '........................',
    '........................',
    '........................',
    '.........mmmmmmmm.......',
    '........mlllllllllm.....',
    '.......ml.oO..O..llm....',
    '......mll.O.O.O...llm...',
    '.....mlll.O..OO....llm..',
    '..mmmmmmmmOOOOOmmmmmmmm.',
    '.mlllllllllllllllllllllm',
    '.mllllllllllllllllllllll',
    '.mlllllllllllllllllllllm',
    '.mmmmmmmmmmmmmmmmmmmmmmm',
    '.dddddddddddddddddddddd.',
    '...dddd..........dddd...',
    '..dmmmmd........dmmmmd..',
    '..dmllmd........dmllmd..',
    '...dddd..........dddd...',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
  ],
  // a rosette badge with its tick, a spanner across it
  quality: [
    '........................',
    '.......oo..oo..oo.......',
    '......oyyooyyooyyo......',
    '.....ooyyyyyyyyyyoo.....',
    '....oyyyyyyyyyyyyyyo....',
    '....oyyyyyyyyyyyyyyo....',
    '...ooyyyyyyyyyyywyyoo...',
    '...oyyyyyyyyyyywwyyyo...',
    '....oyyyyyyyyywwyyyo....',
    '...ooyyywyyyywwyyyyoo...',
    '...oyyyywwyywwyyyyyyo...',
    '....oyyyywwwwyyyyyyo....',
    '...ooyyyyywwyyyyyyyoo...',
    '....oyyyyyyyyyyyyyyo....',
    '.....ooyyyyyyyyyyoo.....',
    '......oyyooyyooyyo......',
    '.......oo..oo..oo.......',
    '.........rr...rr........',
    '........rrr...rrr.......',
    '........rr.....rr.......',
    '.......rr.......rr......',
    '........................',
    '........................',
    '........................',
  ],
};

/**
 * Draws one icon: its map scaled, a black outline round it, an ember glow beyond.
 * @param {string[]} map the rows
 * @returns {Buffer} RGBA, SIZE x SIZE
 */
function drawIcon(map) {
  const rgba = Buffer.alloc(SIZE * SIZE * 4), opaque = new Uint8Array(SIZE * SIZE);
  map.forEach((row, mapY) => [...row.padEnd(24, '.')].slice(0, 24).forEach((letter, mapX) => {
    const ink = INKS[letter];
    if (!ink) return;
    for (let dy = 0; dy < SCALE; dy++) {
      for (let dx = 0; dx < SCALE; dx++) {
        const at = (mapY * SCALE + dy) * SIZE + mapX * SCALE + dx;
        rgba.set([...ink, 255], at * 4);
        opaque[at] = 1;
      }
    }
  }));
  // the outline (3 px) and the glow (6 px beyond it) by distance to the art
  const near = (x, y, reach) => {
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        const px = x + dx, py = y + dy;
        if (px >= 0 && py >= 0 && px < SIZE && py < SIZE && opaque[py * SIZE + px]) return true;
      }
    }
    return false;
  };
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (opaque[y * SIZE + x]) continue;
      if (near(x, y, 3)) rgba.set([18, 14, 18, 255], (y * SIZE + x) * 4);
      else if (near(x, y, 7)) rgba.set([255, 90, 26, 60], (y * SIZE + x) * 4);
    }
  }
  return rgba;
}

mkdirSync(new URL('../../assets/upgrades/', import.meta.url), { recursive: true });
for (const [name, map] of Object.entries(ICONS)) {
  writeFileSync(new URL(`../../assets/upgrades/${name}.png`, import.meta.url),
    encodePng(SIZE, SIZE, drawIcon(map)));
}
console.log('wrote', Object.keys(ICONS).join(', '));
