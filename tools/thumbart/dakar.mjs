// tools/thumbart/dakar.mjs - PAIRS-DAKKAR 1 (dakar-1, Sahel Sunrise): a big low sun over layered
// dunes, a lone acacia, one rally truck on a crest with its dust and tracks. 96 x 60 px.
import { Pix } from './pixels.mjs';

const RIM = '#2a1410';
const SKY = ['#c8503a', '#e0703c', '#f0963f', '#f8bc54', '#fdd878'];
// dune sets, far to near: lit side, shade side, deep shade, crest light
const DUNES = [
  { lit: '#f6c47c', shade: '#dc9a64', deep: '#c27e56', rim: '#fde0a8', ripple: '#e8ae66' },
  { lit: '#e6a85e', shade: '#b87444', deep: '#9a5c3c', rim: '#f8cc8c', ripple: '#cc8e50' },
  { lit: '#d48a48', shade: '#9a5a38', deep: '#7c4630', rim: '#eeb070', ripple: '#b4723e' },
  { lit: '#bc6e3c', shade: '#7a4430', deep: '#5c3226', rim: '#dc9458', ripple: '#9c5c34' },
];

/**
 * The sky in flat bands, the sun with its stepped halo.
 * @param pic the picture
 */
function drawSky(pic) {
  const bands = [8, 17, 25, 33, 60];
  let top = 0;
  bands.forEach((bottom, index) => {
    pic.rect(0, top, 96, bottom - top, SKY[index]);
    top = bottom;
  });
  pic.ellipse(30, 34, 21, 21, '#fbc866');
  pic.ellipse(30, 34, 16, 16, '#fcd878');
  pic.ellipse(30, 34, 12, 12, '#fff0a0');
  pic.ellipse(30, 34, 10, 10, '#fff8cc');
  // a few thin streaks of cloud, lit from below
  pic.rect(54, 10, 14, 1, '#f08a48');
  pic.rect(58, 12, 22, 1, '#e87a40');
  pic.rect(8, 7, 12, 1, '#d8603c');
  pic.rect(70, 21, 18, 1, '#f8a24c');
}

/**
 * One dune: a long concave lit slope up the left, a steep shaded slip face on the right, a light
 * crest line.
 * @param pic the picture
 * @param look colours
 * @param crestX px
 * @param crestY px
 * @param baseY the ground the dune stands on, px
 * @param left span of the lit slope, px
 * @param right span of the slip face, px
 */
function dune(pic, look, crestX, crestY, baseY, left, right) {
  const ridgeAt = (x) => {
    if (x <= crestX) return crestY + (baseY - crestY) * (Math.min(1, (crestX - x) / left)) ** 1.7;
    return crestY + (baseY - crestY) * (1 - (1 - Math.min(1, (x - crestX) / right)) ** 2);
  };
  for (let x = Math.round(crestX - left); x <= Math.round(crestX + right); x++) {
    const top = Math.round(ridgeAt(x));
    const onFace = x > crestX;
    for (let y = top; y < 60; y++) {
      if (!onFace) pic.set(x, y, look.lit);
      else pic.set(x, y, y - top < 2 ? look.deep : look.shade);
    }
    pic.set(x, top, onFace ? look.deep : look.rim);
  }
  // wind ripples on the lit slope: dashed lines parallel to the ridge
  for (let offset = 4; offset < baseY - crestY; offset += 4) {
    for (let x = Math.round(crestX - left); x < crestX; x++) {
      const y = Math.round(ridgeAt(x)) + offset;
      if ((x + offset * 3) % 6 < 4 && pic.get(x, y) === look.lit && y < baseY - 1) {
        pic.set(x, y, look.ripple);
      }
    }
  }
}

/**
 * A flat-topped acacia, a silhouette with a lit crown edge.
 * @param pic the picture
 * @param x trunk px
 * @param y foot px
 */
function acacia(pic, x, y) {
  pic.outlined((layer) => {
    layer.line(x, y, x, y - 4, '#4a2c1c', 1);
    layer.line(x, y - 3, x - 3, y - 6, '#4a2c1c', 1);
    layer.line(x, y - 3, x + 3, y - 6, '#4a2c1c', 1);
    layer.ellipse(x, y - 8, 7, 2, '#3c5a2c');
  }, RIM);
  pic.rect(x - 5, y - 9, 6, 1, '#6f8a3c');
  pic.set(x + 3, y - 8, '#2a4020');
  pic.rect(x, y - 7, 5, 1, '#2a4020');
}

/**
 * The rally truck in profile, heading left toward the sun, dust behind.
 * @param pic the picture
 * @param x left px
 * @param groundY wheels' foot px
 */
function truck(pic, x, groundY) {
  pic.outlined((layer) => {
    layer.rect(x, groundY - 8, 24, 3, '#2c2420');                 // chassis
    layer.rect(x + 1, groundY - 15, 8, 8, '#e84a1c');             // cab
    layer.rect(x + 1, groundY - 15, 8, 1, '#f7efe0');
    layer.rect(x + 2, groundY - 14, 3, 3, '#7fc1e6');             // windscreen
    layer.rect(x + 10, groundY - 12, 14, 5, '#f1ead8');           // cargo bed
    layer.rect(x + 10, groundY - 11, 14, 1, '#d63a1c');           // stripe
    layer.rect(x + 10, groundY - 8, 14, 1, '#b8ae98');
    layer.rect(x + 12, groundY - 15, 4, 3, '#2c2420');            // spare wheel on top
  }, RIM);
  pic.rect(x + 1, groundY - 8, 8, 1, '#a82c14');
  pic.set(x, groundY - 12, '#ffe27a');
  pic.set(x, groundY - 11, '#ffe27a');
  for (const wheelX of [x + 4, x + 11, x + 19]) {
    pic.outlined((layer) => layer.ellipse(wheelX, groundY - 3, 3, 3, '#26201e'), RIM);
    pic.set(wheelX, groundY - 3, '#8a847a');
    pic.set(wheelX + 1, groundY - 4, '#4a443e');
  }
  // dust: stepped puffs rising and spreading behind the truck
  const puffs = [[x + 27, groundY - 3, 3, 2], [x + 33, groundY - 5, 4, 3], [x + 40, groundY - 8, 5, 4],
    [x + 46, groundY - 12, 5, 4]];
  puffs.forEach(([px, py, rx, ry], index) => {
    pic.ellipse(px, py, rx, ry, index < 2 ? '#e8c08a' : '#f0d0a0');
    pic.ellipse(px - 1, py - 1, Math.max(1, rx - 2), Math.max(1, ry - 2), '#f6dcb4');
  });
}

/**
 * Pairs-Dakkar 1, sunrise.
 * @returns the picture
 */
export function drawSahelSunrise() {
  const pic = new Pix(96, 60);
  drawSky(pic);
  dune(pic, DUNES[0], 72, 31, 44, 80, 24);
  acacia(pic, 84, 34);
  dune(pic, DUNES[1], 30, 43, 54, 40, 30);
  dune(pic, DUNES[2], 80, 44, 56, 70, 20);
  truck(pic, 42, 49);
  // the truck's tracks, two dashed lines down the lit slope behind it
  for (let x = 70; x < 94; x += 3) {
    pic.set(x, 50 + (x - 70) / 5, DUNES[2].shade);
    pic.set(x + 1, 52 + (x - 70) / 5, DUNES[2].shade);
  }
  dune(pic, DUNES[3], 10, 45, 60, 20, 62);
  return pic;
}
