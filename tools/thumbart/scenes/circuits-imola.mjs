// tools/thumbart/scenes/circuits-imola.mjs - circuit picture (worker GM): Imolasses, the Imola
// Grand Prix circuit - the memorable thing of the place: the road falling through the park
// under tall cypresses and plane trees, a fort of the town on the hill behind, the river curling
// past, a gravel trap and red and white kerbs at the hairpin.
import { RIM, KERB_RED, KERB_WHITE, newSky, cloud, ground, roundTree, ribbon, kerb }
  from '../scenekit.mjs';

const TREE_LOOK = { lit: '#6aa84e', mid: '#4a8a3c', dark: '#2f5e2e' };
const CYPRESS = { lit: '#3a6a42', dark: '#234530' };
const BRICK = '#c9825a', BRICK_DARK = '#a4603f', STONE = '#d8cdb0';

/**
 * A tall narrow cypress.
 * @param pic the picture
 * @param x px, its middle
 * @param foot the foot row
 * @param height px
 */
function cypress(pic, x, foot, height) {
  pic.outlined((layer) => {
    layer.ellipse(x, foot - height + 3, 2, height / 2, CYPRESS.lit);
    layer.rect(x - 1, foot - 2, 2, 2, '#3a2a20');
  }, RIM);
  pic.rect(x + 1, foot - height + 4, 1, height - 6, CYPRESS.dark);
}

/**
 * The fort on the hill: a squat brick keep with four corner towers.
 * @param pic the picture
 * @param x px, its left
 * @param foot the foot row
 */
function fort(pic, x, foot) {
  pic.outlined((layer) => {
    layer.rect(x, foot - 7, 20, 7, BRICK);
    for (const at of [x - 1, x + 16]) layer.rect(at, foot - 10, 5, 10, BRICK_DARK);
  }, RIM);
  for (const at of [x - 1, x + 16]) pic.rect(at, foot - 11, 5, 1, STONE);
  pic.rect(x + 5, foot - 5, 2, 3, '#4a3a30');
  pic.rect(x + 12, foot - 5, 2, 3, '#4a3a30');
  pic.rect(x + 4, foot - 8, 12, 1, STONE);
}

/**
 * Imolasses: the fort on its hill, the park's trees, the river, the road down to the hairpin.
 * @returns the picture
 */
export function drawImola() {
  const pic = newSky(['#8fc0ea', '#aed2ee', '#d0e4ee', '#f1e8cc'], [12, 22, 30, 34]);
  cloud(pic, 8, 6, 17);
  cloud(pic, 62, 9, 19);
  // the hill of the town and its fort
  ground(pic, [[0, 28], [20, 25], [46, 22], [70, 25], [96, 28]], '#7a9e5a', '#98bc70', 38);
  fort(pic, 38, 26);
  for (const [x, foot] of [[8, 30], [18, 29], [76, 29], [86, 30]]) cypress(pic, x, foot, 9);
  // the river between hill and park
  pic.rect(0, 36, 96, 4, '#6a9ec0');
  pic.rect(0, 36, 96, 1, '#9cc4dc');
  pic.rect(10, 38, 12, 1, '#9cc4dc');
  pic.rect(58, 37, 16, 1, '#9cc4dc');
  // the park: grass, plane trees, cypresses
  pic.rect(0, 40, 96, 20, '#68884c');
  pic.rect(0, 40, 96, 1, '#8fb070');
  for (const [x, foot, radius] of [[6, 45, 5], [26, 44, 4], [70, 44, 5], [90, 46, 4]]) {
    roundTree(pic, x, foot, radius, TREE_LOOK);
  }
  cypress(pic, 44, 45, 12);
  cypress(pic, 50, 44, 10);
  // the road down to the hairpin, the gravel trap on its outside, red and white kerbs
  pic.rect(46, 50, 42, 10, '#cdb98a');
  pic.rect(46, 50, 42, 1, '#e0d0a4');
  ribbon(pic, [[-2, 47], [20, 48], [42, 50], [60, 53], [74, 57], [84, 62]], 8);
  kerb(pic, 60, 49, 80, 55, 3);
  pic.line(0, 47, 40, 50, '#e8e4d4', 1);
  for (let i = 0; i < 6; i++) pic.rect(4 + i * 3, 43, 2, 1, i % 2 ? KERB_WHITE : KERB_RED);
  return pic;
}

export const PICTURES = { imola: drawImola };
export const ALSO = {};
