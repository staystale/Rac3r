// brands/wanlee.mjs - WANLEE (tyres, pale and red): "wan" is pale and unwell: a sickly round face
// with a big sticking plaster across it and a bead of sweat. "Slightly pale. Fully round."
import { TONES, rampOf, rimStops, ovalMask, polyMask, plate, fillMask, outline, newPic, boxMask, bevelFill, lay, Mask } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const PALE = rampOf('#cfd9d2'), RED = rampOf('#d8262d'), PLASTER = '#f0d6b8';

/**
 * A pale round face, crossed eyes, a wobbly mouth, a plaster across it, a drop of sweat.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param radius px
 */
function palePatient(pic, cx, cy, radius) {
  const w = pic.width, h = pic.height, r = radius;
  const face = ovalMask(w, h, cx, cy, r, r);
  outline(pic, face, '#0b0d12');
  bevelFill(pic, face, PALE);
  const thick = Math.max(1, Math.round(r / 6));
  for (const side of [-1, 1]) {
    const ex = cx + side * r * 0.38, ey = cy - r * 0.15;
    pic.line(Math.round(ex - r * 0.14), Math.round(ey - r * 0.14), Math.round(ex + r * 0.14), Math.round(ey + r * 0.14), '#14161a', thick);
    pic.line(Math.round(ex - r * 0.14), Math.round(ey + r * 0.14), Math.round(ex + r * 0.14), Math.round(ey - r * 0.14), '#14161a', thick);
  }
  pic.path([[cx - r * 0.35, cy + r * 0.5], [cx - r * 0.12, cy + r * 0.38], [cx + r * 0.12, cy + r * 0.52], [cx + r * 0.35, cy + r * 0.4]], '#14161a', thick);
  const strip = polyMask(w, h, [[cx - r * 0.95, cy - r * 0.55], [cx - r * 0.7, cy - r * 0.78], [cx + r * 0.95, cy + r * 0.3], [cx + r * 0.7, cy + r * 0.55]])
    .minus(ovalMask(w, h, cx, cy, 0, 0));
  const clipped = polyMask(w, h, [[cx - r * 0.95, cy - r * 0.55], [cx - r * 0.7, cy - r * 0.78], [cx + r * 0.95, cy + r * 0.3], [cx + r * 0.7, cy + r * 0.55]]);
  const onFace = clipped.minus(new Mask(w, h, (x, y) => !face.has(x, y)));
  outline(pic, onFace, '#7a5a40');
  fillMask(pic, onFace, PLASTER);
  void strip;
  fillMask(pic, ovalMask(w, h, cx + r * 0.95, cy - r * 0.6, Math.max(1, r * 0.12), Math.max(1.5, r * 0.2)), '#7fd8ff');
}

/** @returns the WANLEE sticker (18 x 10): a pale face with a plaster and a bead of sweat */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, rampOf('#a8c8e8'));
  lay(pic, ['..kkkkkk..', '.kppppbbk.', 'kppxpbbpxk', 'kpppbbpppk', 'kppbbppppk', 'kppppmmppk', '.kppppppk.',
    '..kkkkkk..'], 3, 1, { k: '#0b0d12', p: '#cfd9d2', b: '#f0d6b8', x: '#14161a', m: '#14161a' });
  lay(pic, ['s', 's'], 14, 3, { s: '#7fd8ff' });
  return pic;
}

/** @returns the WANLEE board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#cfd9d2', rim: rimStops(RED), icon: (pic, a) =>
    palePatient(pic, a.left + a.width / 2 - 2, a.top + a.height / 2, 14),
  name: 'WANLEE', nameRamp: rampOf('#e8302e'), slogan: 'SLIGHTLY PALE. FULLY ROUND.', sloganRamp: rampOf('#4a5a56', 0.4) });
}
