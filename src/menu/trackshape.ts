// menu/trackshape.ts - THE TRACK-SHAPE MINI LINE on a track card (?thumbart): a tiny one-colour
// line of the level's centre line, beside the card's name, kind and length. The shapes are data
// (assets/thumbs/art/shapes.json, made by tools/thumbart/shapes.mjs from each level's own
// centre line), read once; a card opened before they arrive holds its place and is filled then.
import { FIX } from '../core/fixes.ts';
import { addElement } from './widgets.ts';

// one level's simplified centre line: points scaled so the longer side is 100, w x h its extent;
// open: a point-to-point stage (start and finish marked), else a loop
interface Shape {
  pts: number[];
  w: number;
  h: number;
  open?: number;
  free?: number;
}

// the mini line's box, css px
const BOX_W = 46, BOX_H = 40;
// the empty margin inside the box, css px (room for the end marks)
const PAD = 4;
// the line's width, css px
const LINE_PX = 1.6;
// the end marks' radius, css px
const MARK_R = 2.4;
// the free-roam arrows: how many point out, how long (from the centre) and the head's size, css px
const ARROW_COUNT = 8, ARROW_LEN = 16, ARROW_HEAD = 4.5;
const SVG_NS = 'http://www.w3.org/2000/svg';

let shapes: Promise<Record<string, Shape>> | null = null;

/**
 * The shapes file, read once (an empty record if it cannot be read: the cards show no line).
 * @returns level id -> shape
 */
function readShapes(): Promise<Record<string, Shape>> {
  shapes ??= fetch(new URL('assets/thumbs/art/shapes.json', document.baseURI))
    .then((reply) => (reply.ok ? reply.json() : {}) as Promise<Record<string, Shape>>)
    .catch(() => ({}));
  return shapes;
}

/**
 * One SVG element.
 * @param tag the element name
 * @param attrs its attributes
 * @returns the element
 */
function svgElement(tag: string, attrs: Record<string, string | number>): SVGElement {
  const elem = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs)) elem.setAttribute(name, String(value));
  return elem;
}

/**
 * The free-roam icon: arrows pointing out every way from a joined centre.
 * @returns the SVG
 */
function drawArrows(): SVGElement {
  const svg = svgElement('svg', { width: BOX_W, height: BOX_H, viewBox: `0 0 ${BOX_W} ${BOX_H}` });
  const centreX = BOX_W / 2, centreY = BOX_H / 2;
  let path = '';
  for (let i = 0; i < ARROW_COUNT; i++) {
    const angle = (i / ARROW_COUNT) * Math.PI * 2, cos = Math.cos(angle), sin = Math.sin(angle);
    const tipX = centreX + cos * ARROW_LEN, tipY = centreY + sin * ARROW_LEN;
    path += `M${centreX} ${centreY}L${tipX.toFixed(1)} ${tipY.toFixed(1)}`;
    for (const side of [-1, 1]) {
      const back = angle + Math.PI + side * 0.6;
      path += `M${tipX.toFixed(1)} ${tipY.toFixed(1)}L`
        + `${(tipX + Math.cos(back) * ARROW_HEAD).toFixed(1)} `
        + `${(tipY + Math.sin(back) * ARROW_HEAD).toFixed(1)}`;
    }
  }
  svg.appendChild(svgElement('path', { d: path, fill: 'none', stroke: 'currentColor',
    'stroke-width': LINE_PX, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  return svg;
}

/**
 * Draws a shape fitted to the box, centred, aspect kept.
 * @param shape the shape
 * @returns the SVG
 */
function drawShape(shape: Shape): SVGElement {
  const scale = Math.min((BOX_W - 2 * PAD) / Math.max(shape.w, 1),
    (BOX_H - 2 * PAD) / Math.max(shape.h, 1));
  const left = (BOX_W - shape.w * scale) / 2, top = (BOX_H - shape.h * scale) / 2;
  const points: string[] = [];
  for (let i = 0; i < shape.pts.length; i += 2) {
    points.push(`${(left + shape.pts[i] * scale).toFixed(1)},`
      + `${(top + shape.pts[i + 1] * scale).toFixed(1)}`);
  }
  const svg = svgElement('svg', { width: BOX_W, height: BOX_H, viewBox: `0 0 ${BOX_W} ${BOX_H}` });
  svg.appendChild(svgElement('polyline', { points: points.join(' '), fill: 'none',
    stroke: 'currentColor', 'stroke-width': LINE_PX, 'stroke-linejoin': 'round',
    'stroke-linecap': 'round' }));
  if (shape.open) {
    const [startX, startY] = points[0].split(','), [endX, endY] = points[points.length - 1]
      .split(',');
    svg.appendChild(svgElement('circle', { cx: startX, cy: startY, r: MARK_R,
      fill: 'currentColor' }));
    svg.appendChild(svgElement('circle', { cx: endX, cy: endY, r: MARK_R, fill: 'none',
      stroke: 'currentColor', 'stroke-width': LINE_PX }));
  }
  return svg;
}

/**
 * Lays a track card's text out for the mini line: a row under the picture with the text column on
 * the left and the shape on the right. Off (?thumbart not on), nothing changes: the card itself
 * holds the text.
 * @param card the card
 * @param levelId the level whose shape it shows
 * @returns where the card's name, kind and length go
 */
export function cardTextParent(card: HTMLElement, levelId: string): HTMLElement {
  if (!FIX.thumbart) return card;
  const foot = addElement(card, 'div', '', 'foot');
  const text = addElement(foot, 'div', '', 'ftx');
  const slot = addElement(foot, 'div', '', 'shape');
  void readShapes().then((all) => {
    const shape = all[levelId];
    if (shape && slot.isConnected) slot.appendChild(shape.free ? drawArrows() : drawShape(shape));
  });
  return text;
}
