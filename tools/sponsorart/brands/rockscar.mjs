// brands/rockscar.mjs - ROCKSCAR (energy drink, the Rockstar parody): black and gold, and the star
// is a boulder with a crack across it that somebody has put a plaster on.
import { TONES, rampOf, polyMask, ovalMask, plate, fillMask, newPic, boxMask, outline, bevelFill, GOLD } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const GOLDR = rampOf(TONES.gold), ROCK = rampOf('#8a8f98'), PLASTER = '#f3dcc0';

/**
 * A boulder with a zigzag crack and a plaster stuck across the crack.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param width px
 * @param height px
 */
function scarredRock(pic, left, top, width, height) {
  const x = (s) => left + width * s, y = (s) => top + height * s;
  const rock = polyMask(pic.width, pic.height, [[x(0.05), y(0.7)], [x(0.15), y(0.3)], [x(0.4), y(0.08)],
    [x(0.7), y(0.1)], [x(0.92), y(0.4)], [x(0.98), y(0.8)], [x(0.7), y(1)], [x(0.25), y(0.98)]]);
  plate(pic, rock, 0, ROCK);
  const thick = Math.max(1, Math.round(width / 14));
  pic.path([[x(0.55), y(0.1)], [x(0.45), y(0.35)], [x(0.6), y(0.5)], [x(0.42), y(0.75)], [x(0.5), y(0.98)]],
    '#14161a', thick);
  const strip = polyMask(pic.width, pic.height, [[x(0.22), y(0.36)], [x(0.3), y(0.28)], [x(0.8), y(0.66)],
    [x(0.72), y(0.76)]]);
  outline(pic, strip, '#7a5a40');
  fillMask(pic, strip, PLASTER);
  fillMask(pic, boxMask(pic.width, pic.height, Math.round(x(0.46)), Math.round(y(0.5)), Math.max(1, thick), Math.max(1, thick), 0), '#c8a888');
}

/** @returns the ROCKSCAR sticker (18 x 10): a grey boulder with a plaster across it */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, rampOf('#17181c'));
  outline(pic, boxMask(18, 10, 1, 1, 16, 8, 0), GOLDR.mid);
  const rock = ovalMask(18, 10, 9, 5.2, 6.2, 3.6);
  outline(pic, rock, '#0b0d12');
  bevelFill(pic, rock, ROCK);
  pic.line(5, 7, 13, 3, '#7a5a40', 3);
  pic.line(5, 7, 13, 3, PLASTER, 2);
  pic.set(8, 2, '#14161a');
  pic.set(9, 3, '#14161a');
  pic.set(10, 7, '#14161a');
  pic.set(11, 8, '#14161a');
  return pic;
}

/** @returns the ROCKSCAR board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#17181c', rim: GOLD, icon: (pic, a) => scarredRock(pic, a.left, a.top, a.width, a.height),
    name: 'ROCKSCAR', nameRamp: GOLDR, slogan: 'HARD ROCK. SOFT PLASTER.',
    sloganRamp: rampOf('#fbfcfe', 0.4) });
}
