// _ticketspot.mjs - finds where each trophy room's police-ticket place (holder and plaque) can go
// without touching a trophy, a light, a picture, a curtain, a pillar, a window, the chandelier,
// the cornice, the grime or the title, on a phone upright (195 art px wide) and on its side (422).
//   node tools/scratch/_ticketspot.mjs   (prints, for each room, the best spot that fits both)
for (const pair of ['trophyset=1', 'storyevents=1']) {
  const [name, value] = pair.split('=');
  process.env[name.toUpperCase()] = value;
}
const fake = () => ({ style: {}, width: 0, height: 0, getContext: () => ({ fillRect() {}, clearRect() {},
  createPattern: () => ({}), save() {}, restore() {}, translate() {} }) });
globalThis.document = { createElement: fake };
const art = await import('../../src/menu/roomart.ts');
const layout = await import('../../src/menu/roomlayout.ts');
const tickets = await import('../../src/menu/roomtickets.ts');
const place = await import('../../src/story/trophyplace.ts');
const COUNT = place.trophyEvents().length, TITLE = layout.TITLE_ROWS, MARGIN = 2;
const BOX = { wide: tickets.TICKET_PLAQUE.wide + 2,
  high: tickets.HOLDER.high + tickets.TICKET_PLAQUE.gap + tickets.TICKET_PLAQUE.high + 2 };
function obstacles(room, width, slots) {
  const out = [];
  for (const item of room.dressing) {
    if (item.fix === 'floor') continue;
    const rows = art.SPRITES[item.sprite], scale = item.scale ?? 1;
    const top = item.fix === 'ceil' ? 0 : item.high ?? 6;
    out.push({ x0: width * item.at - rows[0].length * scale / 2, x1: width * item.at + rows[0].length * scale / 2,
      y0: top, y1: top + rows.length * scale, what: item.sprite });
  }
  for (const slot of slots) {
    out.push({ x0: slot.col - 22, x1: slot.col + 22, y0: slot.feet - 54 - TITLE, y1: slot.plaqueTop + 12 - TITLE, what: 'trophy' });
  }
  const wall = (x0, x1, y0, y1, what) => out.push({ x0, x1, y0, y1, what });
  if (room.id === 'caravan') {
    wall(0, 26, 0, 22, 'mould'); wall(width - 22, width, 0, 26, 'mould and cobweb');
    wall(width * 0.16 - 2, width * 0.16 + 22, 6, 26, 'window'); wall(width * 0.4 - 16, width * 0.4 + 16, 0, 28, 'smoke');
  }
  if (room.id === 'mansion') {
    wall(width * 0.11, width * 0.17, 0, 999, 'curtain'); wall(width * 0.86, width * 0.92, 0, 999, 'curtain');
    wall(width * 0.03 - 4, width * 0.03 + 8, 0, 999, 'pillar'); wall(width * 0.97 - 8, width * 0.97 + 4, 0, 999, 'pillar');
    wall(width / 2 - 26, width / 2 + 26, 0, 50, 'chandelier'); wall(0, width, 0, 5, 'cornice');
  }
  if (room.id === 'carstle') {
    for (const share of [0.3, 0.7]) wall(width * share - 14, width * share + 14, 4, 56, 'window');
    wall(0, width, 0, 5, 'cornice');
  }
  if (room.id === 'detached') for (const slot of slots) wall(slot.col - 12, slot.col + 12, slot.feet - 52 - TITLE, slot.feet - TITLE, 'lamp light');
  return out;
}
const hits = (box, list) => list.filter((one) => box.x0 < one.x1 + MARGIN && one.x0 < box.x1 + MARGIN
  && box.y0 < one.y1 + MARGIN && one.y0 < box.y1 + MARGIN);
const boxAt = (view, at, high) => ({ x0: view.width * at - BOX.wide / 2, x1: view.width * at + BOX.wide / 2,
  y0: high - 1, y1: high - 1 + BOX.high });
for (const room of art.ROOMS) {
  const views = [[195, 660], [422, 195]].map(([wide, high]) => {
    const pic = layout.layoutRoom(room.id, { widthPx: wide * 2, heightPx: high * 2, scale: 2 }, { count: COUNT, tickets: 0 });
    return { width: pic.width, list: obstacles(room, pic.width, pic.slots) };
  });
  const good = [];
  for (let high = 3; high <= room.headRows - BOX.high + 2; high++) for (let at = 0.06; at <= 0.94; at += 0.005) {
    const ok = views.every((view) => {
      const box = boxAt(view, at, high);
      return box.x0 >= 2 && box.x1 <= view.width - 2 && !hits(box, view.list).length;
    });
    if (ok) good.push({ at: Math.round(at * 1000) / 1000, high });
  }
  good.sort((one, two) => Math.abs(one.at - 0.5) - Math.abs(two.at - 0.5) || one.high - two.high);
  const now = views.map((view) => hits(boxAt(view, room.tickets.at, room.tickets.high), view.list).map((one) => one.what).join('+') || 'clear').join(' / ');
  console.log(room.id, 'head', room.headRows, 'fits both:', good.length, 'best', JSON.stringify(good[0] ?? 'NONE'), '| now', JSON.stringify(room.tickets.at) + '/' + room.tickets.high, now);
}
process.exit(0);
