// floor.mjs - the REAL warehouse floor (menu/whfloor.ts) on a page of its own, no game: for
// pictures of the lettering and bays, and (?sheet=1) a contact sheet of every tyre drawn by the
// warehouse's painter beside the home rack's own (render/rackstack.ts).
import { TYRES, tyreOf } from '/src/cars.ts';
import { MENU_PIXEL_CSS } from '/src/menu/pixelstyle.ts';
import { CSS } from '/src/menu/style.ts';
import { ensureTyreStyle } from '/src/menu/tyrestyle.ts';
import { ensureWarehouseStyle } from '/src/menu/whstyle.ts';
import { createFloor } from '/src/menu/whfloor.ts';
import { drawFloorStack, STACK_BOX } from '/src/menu/whstacks.ts';
import { drawRackStack } from '/src/render/rackstack.ts';
import { stackLook, HOME_STACK_TYRES } from '/src/game/hubrack.ts';

const sheet = document.createElement('style');
sheet.textContent = CSS + MENU_PIXEL_CSS;
document.head.prepend(sheet);
ensureTyreStyle();
ensureWarehouseStyle();
const query = new URLSearchParams(location.search);
const host = document.getElementById('menu');
await document.fonts.load('700 16px R3Head');

if (query.get('sheet')) {
  // each tyre twice: the warehouse's painter, and the home rack's call as hubrack.ts makes it
  const dpr = window.devicePixelRatio || 1, unit = 3, side = Math.ceil(STACK_BOX * unit * dpr);
  const cols = 7, canvas = document.createElement('canvas'), rows = Math.ceil(TYRES.length / cols);
  canvas.width = cols * side * 2 + 8;
  canvas.height = rows * (side + 16 * dpr);
  host.style.overflow = 'auto';
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#3a3840';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const bad = [], differs = [];
  TYRES.forEach((tyre, index) => {
    const left = (index % cols) * side * 2 + 4, top = Math.floor(index / cols) * (side + 16 * dpr);
    drawFloorStack(ctx, { x: left + side / 2, y: top + side / 2 }, { dpr, cssPerArt: unit },
      { tyre: tyre.id, wear: 0, isGrey: false, mark: false, fade: 1 });
    const look = stackLook(tyreOf(tyre.id));
    const cone = { x: 0, y: 0, kind: 'tyrestack', down: 0, ang: 0, hx: 0, hy: 0,
      tyres: HOME_STACK_TYRES, wear: 0, ...look };
    ctx.save();
    ctx.translate(left + side + side / 2, top + side / 2);
    ctx.scale(dpr, dpr);
    drawRackStack({ ctx, dpr }, unit, cone, (key, size, paint) => {
      const piece = document.createElement('canvas');
      piece.width = piece.height = size;
      paint(piece.getContext('2d'), size);
      return { c: piece, size };
    });
    ctx.restore();
    if (!look.brand || !look.tread) bad.push(tyre.id);
    const one = ctx.getImageData(left, top, side, side).data;
    const two = ctx.getImageData(left + side, top, side, side).data;
    let apart = 0;
    for (let at = 0; at < one.length; at++) if (one[at] !== two[at]) apart++;
    if (apart) differs.push(tyre.id + ':' + apart);
    ctx.fillStyle = '#f6eee6';
    ctx.font = `${11 * dpr}px monospace`;
    ctx.fillText(tyre.id, left, top + side + 12 * dpr);
  });
  window.__sheetBad = bad;
  window.__sheetDiff = differs;
  canvas.style.cssText = `width:${canvas.width / dpr}px;image-rendering:pixelated`;
  host.appendChild(canvas);
} else {
  const cage = ['road-sport', 'mud-plugger', 'kum-wet', 'pre-spun'].map((tyre, place) => ({ place,
    tyre, wear: 0.2 * place, isSold: false }));
  const model = { fitOf: () => 'fits', brand: 'all', picked: null, liftAt: 0, cage };
  const floor = createFloor(host, () => model, { onPick: () => undefined,
    onScroll: () => undefined });
  floor.box.style.top = '0';
  floor.box.style.bottom = '0';
  floor.resize();
  window.floor = floor;
  floor.repaint();
}
window.__ready = true;
