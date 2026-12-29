import { LEVELS } from '../world/levels/index.ts';
import { catOf, menuCatOf, menuLapOf } from '../world/levels/category.ts';
import { inTrackOrder, sectionsOf } from './listorder.ts';
import { buildLevel } from '../world/load.ts';
import { trackPointNear } from '../world/subtrack.ts';
import { CAR_CLASSES, carClassOf } from '../carclass.ts';
import { ROSTER } from '../cars.ts';
import { THEMES, LENGTHS } from '../stagegen.ts';

// the stage themes by key (stagegen.ts is JavaScript)
const THEME_NAMES = THEMES as Record<string, { name: string }>;
import { saveProfile } from './profile.ts';
import { addPane, addButton, addElement, copyThumb } from './widgets.ts';
import { whenThumbArrives } from './thumbfiles.ts';
import { cardTextParent } from './trackshape.ts';
import { showSetup } from './setup.ts';
import { showSettings } from './settings.ts';
import { showCredits } from './credits.ts';
import { FIX } from '../core/fixes.ts';
import { showStory } from './story.ts';
import { testGate } from '../story/store.ts';
import { unbindStoryCars } from './storycars.ts';
import type { Menu } from '../menu.ts';
import type { Level, StageRecipe } from '../world/types.ts';
import { MENU_COL } from './palette.ts';
import { CARSTLE_TRACKS, isHomeLevel, ownedCarstleTrackLevel } from '../story/homes.ts';
import { showSceneryList, showRoadList, roadTrackCount } from './roadpick.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import { addLapRecorderRow } from './laprecmenu.ts';

export const KIND: Record<string, string> = { lab: 'TEST GROUND', 'test-track': 'CIRCUIT',
  thruston: 'UK CIRCUIT',
  'castle-cum': 'UK CIRCUIT', 'brands-snatch': 'UK CIRCUIT · GP', knobhill: 'RALLYCROSS',
  wobbly: 'STADIUM · HEAD-TO-HEADBUTT', stadeprance: 'STADIUM · HEAD-TO-HEADBUTT',
  birdsmess: 'STADIUM · HEAD-TO-HEADBUTT', crossovercross: 'RALLYCROSS · HEAD-TO-HEADBUTT',
  xgayms: 'RALLYCROSS · X GAYMS', nitrousnook: 'RALLYCROSS · NITRO',
  'knobhill-circuit': 'UK CIRCUIT', dongington: 'UK CIRCUIT · GP',
  'dongington-national': 'UK CIRCUIT · NATIONAL', sillystone: 'UK CIRCUIT · GP',
  'sillystone-national': 'UK CIRCUIT · NATIONAL', oultonpork: 'UK CIRCUIT · INTERNATIONAL',
  'oultonpork-island': 'UK CIRCUIT · ISLAND', 'oultonpork-fosters': 'UK CIRCUIT · FROSTERS',
  cadwallop: 'UK CIRCUIT · FULL', 'cadwallop-club': 'UK CIRCUIT · CLUB',
  malarkey: 'UK CIRCUIT · CAR', 'malarkey-oval': 'UK CIRCUIT · OVAL',
  anglesleazy: 'UK CIRCUIT · INTERNATIONAL', 'anglesleazy-coastal': 'UK CIRCUIT · COASTAL',
  'anglesleazy-national': 'UK CIRCUIT · NATIONAL', 'anglesleazy-club': 'UK CIRCUIT · CLUB',
  goodwoody: 'UK CIRCUIT', croughed: 'UK CIRCUIT', 'croughed-club': 'UK CIRCUIT · CLUB',
  pembreezy: 'UK CIRCUIT', blighty: 'UK CIRCUIT · OUTER', blightyrx: 'RALLYCROSS',
  croughedrx: 'RALLYCROSS', pembreezyrx: 'RALLYCROSS', holyjeez: 'RALLYCROSS',
  spa: 'WORLD CIRCUIT · GP', monza: 'WORLD CIRCUIT · GP',
  nordschlep: 'WORLD CIRCUIT · NORDSCHLEP', lemans: 'WORLD CIRCUIT · 24 MINUTES',
  suzuka: 'WORLD CIRCUIT · GP', yasmarina: 'WORLD CIRCUIT · GP', hockenheim: 'WORLD CIRCUIT · GP',
  mugello: 'WORLD CIRCUIT · GP', albertpark: 'WORLD CIRCUIT · GP',
  redbullring: 'WORLD CIRCUIT · GP',
  interlagos: 'WORLD CIRCUIT · GP', imola: 'WORLD CIRCUIT · GP',
  zandvoort: 'WORLD CIRCUIT · GP', lagunaseca: 'WORLD CIRCUIT',
  montreal: 'WORLD CIRCUIT · GP',
  bathurst: 'WORLD CIRCUIT · MOUNTAIN', moanaco: 'WORLD CIRCUIT · STREETS',
  'brands-snatch-indy': 'UK CIRCUIT · INDY', snotterton: 'UK CIRCUIT · 300',
  'snotterton-200': 'UK CIRCUIT · 200', 'snotterton-100': 'UK CIRCUIT · 100',
  'sweaty-lamb': 'RALLY STAGE', 'spikes-peak': 'HILL CLIMB', 'shelsley-squalls': 'HILL CLIMB',
  'prescot-free': 'HILL CLIMB', 'gurston-frown': 'HILL CLIMB', 'hairwood-hill': 'HILL CLIMB',
  'lotion-park': 'HILL CLIMB', 'les-danglers': 'HILL CLIMB',
  'hairuna-pass': 'HILL CLIMB · DOWNHILL',
  'turini-1': 'RALLY STAGE · MONTE 1/2', 'turini-2': 'RALLY STAGE · MONTE 2/2',
  'dakar-1': 'DAKAR STAGE',
  ouninpohja: 'RALLY STAGE · FINLAND', sardinia: 'RALLY STAGE · SARDINIA',
  safari: 'RALLY STAGE · KENYA',
  acropolis: 'RALLY STAGE · GREECE',
  fafe: 'RALLY STAGE · PORTUGAL', panzer: 'RALLY STAGE · GERMANY',
  condor: 'RALLY STAGE · ARGENTINA', whaanga: 'RALLY STAGE · NEW ZEALAND',
  corsica: 'RALLY STAGE · FRANCE', mexico: 'RALLY STAGE · MEXICO',
  japan: 'RALLY STAGE · JAPAN', croatia: 'RALLY STAGE · CROATIA', estonia: 'RALLY STAGE · ESTONIA',
  'dakar-2': 'DAKAR STAGE',
  'dakar-3': 'DAKAR STAGE',
  'dakar-4': 'DAKAR STAGE', 'dakar-5': 'DAKAR STAGE', 'dakar-6': 'DAKAR STAGE',
  killder: 'RALLY STAGE · FOREST', 'slidden-hill': 'RALLYCROSS', 'grass-track': 'AUTOGRASS',
  'stock-car': 'OVAL', oldwobbly: 'OVAL · SPEEDWAY', 'grassoval-meet': 'AUTOGRASS',
  'grassoval-speedway': 'OVAL · SHALE SPEEDWAY', naffcar: 'OVAL', dieatona: 'SUPERSPEEDWAY',
  'dieatona-road': 'SUPERSPEEDWAY · ROAD COURSE', sandbox: 'CIRCUIT', ebisoo: 'DRIFT TRACK',
  'mayhem-drift': 'DRIFT TRACK', 'slidden-drift': 'DRIFT TRACK',
  'knobhill-drift': 'DRIFT TRACK', 'fudji-drift': 'DRIFT TRACK',
  'bowling-alley': 'TEST GROUND', testcentre: 'TRAINING GROUND', 'rough-patch': 'TEST GROUND' };
// TRACK CATEGORIES (the kind of each level: world/levels/category.ts). ALL TRACKS keeps the old
// flat grid one tap away.
const CATS = [
  { id: 'circuits', name: 'CIRCUITS', sub: 'road racing · laps · grids' },
  // (shown only with a level listed under it: world/levels/category.ts LISTED_UNDER, F1_LISTED;
  // F1 CIRCUITS the Grand Prix calendar's, WORLD CIRCUITS the rest)
  { id: 'f1', name: 'F1 CIRCUITS', sub: 'the Grand Prix calendar' },
  { id: 'world', name: 'WORLD CIRCUITS',
    sub: 'endurance · GT · mountain' },
  { id: 'rally', name: 'RALLY STAGES', sub: 'point to point · against the clock' },
  // (shown only with a hill climb in it)
  { id: 'hillclimb', name: 'HILL CLIMBS', sub: 'one run up · against the clock' },
  { id: 'rx', name: 'RALLYCROSS', sub: 'mixed surface' },
  // (shown only with a level listed under it: world/levels/sst-venues.ts)
  { id: 'sst', name: 'SUPER TRUCKS', sub: 'stadium trucks · jump ramps' },
  // (shown only with the drift track listed: world/levels/drifttrack.ts)
  { id: 'drift', name: 'DRIFT', sub: 'linked bends · angle · style' },
  { id: 'ovals', name: 'OVALS', sub: 'stock car · speedway · autograss' },
  { id: 'roads', name: 'ENDLESS ROADS', sub: 'how far can you get?' },
  { id: 'test', name: 'TEST GROUNDS', sub: 'surfaces · physics · free play' },
  { id: 'all', name: 'ALL TRACKS', sub: 'everything in one list' },
];

/**
 * Draws a generated stage's ROAD MAP: the theme's ground, the road (not the ghost return), START
 * green, FINISH chequered.
 * @param canvas canvas to draw into
 * @param level the generated level
 */
function drawRoadMap(canvas: HTMLCanvasElement, level: Level) {
  const ctx = canvas.getContext('2d')!, sub = level.subtrack!, points = sub.pts,
    ghost = sub.ghost;
  const ground = ({ forest: '#2c3b27', alpine: '#3a4434', snow: '#cfd8df',
    desert: '#b89a68' } as Record<string, string>)[level.gen!.theme] || '#2c3b27';
  const roadCol = ({ forest: '#8a7a5c', alpine: '#4a4d55', snow: '#f4f7fa',
    desert: '#d8bf8c' } as Record<string, string>)[level.gen!.theme] || '#888';
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const point of points) {
    minX = Math.min(minX, point.x);
  maxX = Math.max(maxX, point.x);
  minY = Math.min(minY, point.y);
  maxY = Math.max(maxY, point.y);
  }
  const scale = Math.min((canvas.width - 24) / (maxX - minX || 1), (canvas.height - 24)
    / (maxY - minY || 1)), mapX = (x: number) => 12 + (x - minX) * scale
    + ((canvas.width - 24) - (maxX - minX) * scale) / 2,
      mapY = (y: number) => 12 + (y - minY) * scale
    + ((canvas.height - 24) - (maxY - minY) * scale) / 2;
  const isG = (i: number) => ghost && points[i].dist >= ghost.d0 - 0.01 && points[i].dist < ghost.d1
    - 0.01;
  for (const [lineWidth, col] of [[Math.max(4, sub.width * scale + 3), 'rgba(0,0,0,0.45)'],
    [Math.max(2.5, sub.width * scale), roadCol]] as [number, string][]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      if (isG(i)) {
      ctx.lineTo(mapX(points[i].x), mapY(points[i].y));
    ctx.stroke();
    ctx.beginPath();
    continue;
    }
    if (i === 0 || isG(i - 1)) ctx.moveTo(mapX(points[i].x),
      mapY(points[i].y)); else ctx.lineTo(mapX(points[i].x), mapY(points[i].y));
    }
    ctx.lineTo(mapX(points[0].x), mapY(points[0].y));
    ctx.stroke();
  }
  const finish = trackPointNear(level.subtrack!, level.stage!.finish);
  ctx.fillStyle = MENU_COL.good;
  ctx.beginPath();
  ctx.arc(mapX(points[0].x), mapY(points[0].y), 5, 0, 7);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#111' : '#fff';
  ctx.fillRect(mapX(finish.x) - 5 + (i % 2) * 5, mapY(finish.y) - 5 + (i >> 1) * 5, 5, 5);
  }
}

/**
 * MAIN MENU (spec §2): Story locked, Garage, Test Mode (primary).
 * @param menu the menu context
 */
export function showMainMenu(menu: Menu) {
  // (?storyhub: the Story home is left: its owned-cars garage and its way back go)
  unbindStoryCars(menu);
  menu.homeBack = null;
  menu.storyOut = null;
  const panel = addPane(menu, false);
  // the owner's logo up top, the buttons at the bottom, the demo race between
  // (owner: the pane hid the car being watched) - menu/pixelstyle.ts .mainmenu
  panel.classList.add('mainmenu');
  panel.style.width = '';
  const logoBox = addElement(panel, 'div', '', 'logobox');
  const logo = addElement(logoBox, 'img', '', 'logo') as HTMLImageElement;
  logo.src = 'assets/logo.jpg';
  logo.alt = 'RAC3R - a driving sandbox';
  const buttons = addElement(panel, 'div', '', 'btns');
  // STORY on top, locked for now; the garage lives in test (and story), not here (owner 11-03)
  // (?story: Story opens, and TEST MODE follows its gate - story/save.ts gateOf)
  if (FIX.story) addButton(menu, buttons, 'STORY', () => showStory(menu, () => showMainMenu(menu)),
    'go');
  else addButton(menu, buttons, 'STORY', () => {}, '', true, 'LOCKED');
  addButton(menu, buttons, 'TEST MODE', () => showTrackSelect(menu), 'go', testGate() === 'locked',
    testGate() === 'locked' ? 'LOCKED' : '');
  addButton(menu, buttons, 'SETTINGS', () => showSettings(menu, () => showMainMenu(menu)));
  addButton(menu, buttons, 'CREDITS', () => showCredits(menu, () => showMainMenu(menu)));
}

// thumbnails a category's card in the TEST MODE list shows (its first levels')
const CAT_THUMBS = 3;

/**
 * Whether a level is listed in a TEST MODE category: its own, or ALL TRACKS - every level but the
 * hill climbs (owner 11-22: their own track type, listed only under HILL CLIMBS).
 * @param level the level
 * @param catId the category
 * @returns it is
 */
// (?story: until the licence the Test mode holds the Test Centre only)
const inCat = (level: Level, catId: string) => {
  // (?storyhub: your home is never a track; ?carstle: but the Carstle's own, once it is yours)
  if (isHomeLevel(level.id) && level.id !== ownedCarstleTrackLevel()) return false;
  if (testGate() === 'tc-only' && level.id !== 'testcentre') return false;
  return catId === 'all' ? menuCatOf(level) !== 'hillclimb' : menuCatOf(level) === catId;
};

/**
 * A TEST MODE category's levels, in the menu's order.
 * @param catId the category ('all': every level)
 * @returns its levels
 */
function levelsOfCat(catId: string): Level[] {
  return inTrackOrder(catId, LEVELS.filter((entry) => inCat(entry, catId)));
}

/**
 * The categories a Story TRACK DAY picks from, in Test mode's order and names, each with its
 * levels in Test mode's order (the endless roads and the all-in-one list are left out).
 * @returns the categories that have a level
 */
export function trackDayCategories(): { id: string; name: string; levels: Level[] }[] {
  return CATS.filter((cat) => cat.id !== 'roads' && cat.id !== 'all')
    .map((cat) => ({ id: cat.id, name: cat.name, levels: levelsOfCat(cat.id) }))
    .filter((cat) => cat.levels.length > 0);
}

/**
 * The count a category card shows. Owner 12-16): each scenery x road of the highway is a
 * track, so the highway's one level counts as all of them (ENDLESS ROADS and ALL TRACKS alike).
 * @param levels the category's levels
 * @returns the count
 */
const cardCount = (levels: Level[]): number => levels.length
  + levels.filter((level) => level.endless).length * (roadTrackCount() - 1);

/**
 * The levels whose thumbnails the TEST MODE category list shows - read first (menu/thumbfiles.ts),
 * so the first screen fills before the rest have come.
 * @returns the level ids
 */
export function categoryThumbIds(): string[] {
  const ids = CATS.flatMap((category) => levelsOfCat(category.id).slice(0, CAT_THUMBS))
    .map((level) => level.id);
  return [...new Set(ids)];
}

// px of a thumbnail's empty place (as the thumbnails: game/menuflow.ts paints them 320 wide, 16:10)
const THUMB_W = 320, THUMB_H = 200;

/**
 * Adds a level's thumbnail. One not read yet (the shipped ones are read in the
 * background at load - a screen opened before showed only what had come, and stayed so) holds its
 * place, filled as it arrives (menu/thumbfiles.ts whenThumbArrives).
 * @param parent where it goes
 * @param thumbs level id -> thumbnail
 * @param levelId the level
 */
function addThumb(parent: HTMLElement, thumbs: Record<string, HTMLCanvasElement>,
  levelId: string) {
  const thumb = thumbs[levelId];
  if (thumb) {
    parent.appendChild(copyThumb(thumb));
    return;
  }
  const slot = trackCanvas(document.createElement('canvas'));
  slot.width = THUMB_W;
  slot.height = THUMB_H;
  parent.appendChild(slot);
  whenThumbArrives(levelId, (arrived) => {
    if (!slot.isConnected) return;
    slot.width = arrived.width;
    slot.height = arrived.height;
    slot.getContext('2d')!.drawImage(arrived, 0, 0);
  });
}

/**
 * TEST MODE step 1: CATEGORY LIST (requirement: a menu layer for circuit type, stick appropriate
 * tracks in the correct category — "a BIG LIST", Grass Track in OVALS), then step 1b: that
 * category's track cards (overhead thumbnails).
 * @param menu the menu context
 */
export function showTrackSelect(menu: Menu) {
  const profile = menu.profile;
  const panel = addPane(menu, true);
  addElement(panel, 'h2', 'TEST MODE · CHOOSE A TYPE');
  menu.thumbs = menu.api.thumbs();
  const list = addElement(panel, 'div', '', 'cats');
  for (const category of CATS) {
    const lvs = levelsOfCat(category.id);
    if (!lvs.length || (category.id === 'all' && testGate() === 'tc-only')) continue;
    const button = addButton(menu, list, '', () => {
      profile.lastCat = category.id;
      saveProfile(profile);
      showTrackList(menu, category.id);
    }, 'cat' + (category.id === profile.lastCat ? ' on' : ''));
    const strip = addElement(button, 'div', '', 'strip');
    for (const level of lvs.slice(0, CAT_THUMBS)) addThumb(strip, menu.thumbs!, level.id);
    const text = addElement(button, 'div', '', 'tx');
    addElement(text, 'span', category.name, 'nm');
    addElement(text, 'span', category.sub, 'k');
    addElement(button, 'span', String(cardCount(lvs)), 'n');
  }
  // (?laprec: the lap recorder's five tracks, menu/laprecmenu.ts)
  addLapRecorderRow(menu, panel, () => showTrackSelect(menu));
  const row = addElement(panel, 'div', '', 'row');
  addButton(menu, row, '◀ BACK', () => showMainMenu(menu));
}

/**
 * A SUPER TRUCKS track is raced in a Super truck (?sst1 / ?sst2: the Stadyum Supa Trucks):
 * choosing one with another car selected selects the first Super truck, as the class the AI grid
 * deals from is yours (game/grid.ts aiCarIds: classMates), so the field is the trucks. With neither
 * truck switched on there is no such car and your own stays.
 * @param menu the menu context
 * @param level the level chosen
 */
function adoptSuperTruck(menu: Menu, level: Level): void {
  if (menuCatOf(level) !== 'sst') return;
  const own = carClassOf(menu.profile.active);
  if (own && own.type === 'Super truck') return;
  const truck = CAR_CLASSES.find((entry) => entry.type === 'Super truck')?.cars[0];
  if (truck && ROSTER.some((row) => row.id === truck)) menu.profile.active = truck;
}

/**
 * Adds one level's card to the track grid.
 * @param menu the menu context
 * @param grid the card grid
 * @param level the level the card stands for
 */
function addTrackCard(menu: Menu, grid: HTMLElement, level: Level) {
  const profile = menu.profile;
  const button = addButton(menu, grid, '', () => {
    profile.lastLevel = level.id;
    adoptSuperTruck(menu, level);
    saveProfile(profile);
    // (the endless road's scenery and road first)
    if (level.endless) showSceneryList(menu);
    else showSetup(menu, level);
  }, 'card' + (level.id === profile.lastLevel ? ' on' : ''));
  if (level.gen && !level.fixed) {
    buildLevel(level);   // the generator's stage is generated on first use: its road map below
    const canvas = trackCanvas(document.createElement('canvas'));
    canvas.width = 320;
    canvas.height = 200;
    drawRoadMap(canvas, level);
    button.appendChild(canvas);
    addElement(button, 'span', 'STAGE GENERATOR', 'nm');
    addElement(button, 'span', 'RALLY STAGE · NEW EVERY TIME', 'k');
    addLength(button, [level]);
    return;
  }
  addThumb(button, menu.thumbs!, level.id);
  const text = cardTextParent(button, level.id);
  addElement(text, 'span', level.name, 'nm');
  addElement(text, 'span', level.endless ? 'ENDLESS MOTORWAY' : level.fixed ? 'RALLY STAGE · '
    + THEME_NAMES[level.gen!.theme].name.split(' ')[0] : kindOf(level.id), 'k');
  addLength(text, [level]);
}

/**
 * A card's length line (owner 11-09, passed 11-09: "Can tracks show their length when selecting
 * them / Especially between version of themselves"): the lap - a rally stage's length - in km, a
 * venue's card the range of its layouts'; none for the endless roads and the test grounds.
 * @param button the card
 * @param levels the level, or the venue's layouts
 */
function addLength(button: HTMLElement, levels: Level[]) {
  const laps = levels.map(menuLapOf).filter((lap) => lap > 0);
  if (!laps.length) return;
  const inKm = (metres: number) => (metres / 1000).toFixed(2);
  const low = Math.min(...laps), high = Math.max(...laps);
  const word = levels.every((level) => menuCatOf(level) === 'hillclimb') ? 'COURSE'
    : levels.every((level) => catOf(level) === 'rally') ? 'STAGE' : 'LAP';
  addElement(button, 'span', laps.length > 1
    ? `${word}S ${inKm(low)}-${inKm(high)} KM` : `${word} ${inKm(low)} KM`, 'k');
}

/**
 * The layouts of a level's venue listed in a category (ALL TRACKS: every one of them).
 * @param level the level
 * @param cat the category id (CATS)
 * @returns its venue's layouts there; just the level when it is no venue's layout
 */
function layoutsOf(level: Level, cat: string): Level[] {
  if (!level.venue) return [level];
  return levelsOfCat(cat).filter((entry) => entry.venue === level.venue);
}

/**
 * Adds a venue's card to the track grid, for more than one of its layouts in the list: it opens
 * the venue's layouts (owner 11-09: "once you select a track with multiple layouts it should then
 * show its options ... before it changes to the ... setup menu").
 * @param menu the menu context
 * @param grid the card grid
 * @param cat the category id (CATS)
 * @param layouts the venue's layouts in the list
 */
function addVenueCard(menu: Menu, grid: HTMLElement, cat: string, layouts: Level[]) {
  const last = layouts.find((entry) => entry.id === menu.profile.lastLevel),
    kinds = new Set(layouts.map((entry) => kindOf(entry.id).split(' · ')[0]));
  const button = addButton(menu, grid, '', () => showLayoutList(menu, cat, layouts[0].venue!),
    'card' + (last ? ' on' : ''));
  addThumb(button, menu.thumbs!, (last || layouts[0]).id);
  const text = cardTextParent(button, (last || layouts[0]).id);
  addElement(text, 'span', layouts[0].venue!, 'nm');
  addElement(text, 'span', (kinds.size === 1 ? [...kinds][0] + ' · ' : '') + layouts.length
    + ' LAYOUTS', 'k');
  addLength(text, layouts);
}

// the WRC stages: their label reads WRC instead of RALLY STAGE (passed 12-15)
const WRC_IDS = new Set(['turini-1', 'turini-2', 'ouninpohja', 'sardinia', 'safari',
  'acropolis', 'fafe', 'panzer', 'condor', 'whaanga', 'corsica', 'mexico', 'japan', 'croatia',
  'estonia']);

// ?carstle: the Carstle's track you own, in Test mode, is your own circuit
for (const key of CARSTLE_TRACKS) KIND['storyhub-carstle-' + key + '-track'] = 'YOUR CIRCUIT';

/**
 * A level's kind line on the track list and the setup screen.
 * @param levelId the level id
 * @returns the line: KIND's, WRC for a WRC stage (WRC · FINLAND)
 */
export function kindOf(levelId: string): string {
  const kind = KIND[levelId] || 'TRACK';
  return WRC_IDS.has(levelId) ? kind.replace('RALLY STAGE', 'WRC') : kind;
}

/**
 * TEST MODE step 1b: the track cards of one category, a venue with more than one layout there
 * as one card (owner 11-09: "Menu layout pass").
 * @param menu the menu context
 * @param cat the category id (CATS)
 */
export function showTrackList(menu: Menu, cat: string) {
  // (the endless roads by scenery, then road: menu/roadpick.ts)
  if (cat === 'roads') { showSceneryList(menu); return; }
  const panel = addPane(menu, true), catEntry = CATS.find((entry) => entry.id === cat)
    || CATS[CATS.length - 1];
  addElement(panel, 'h2', 'TEST MODE · ' + catEntry.name);
  menu.thumbs = menu.api.thumbs();
  {
    const cur = LEVELS.find((entry) => entry.gen && !entry.fixed), savedGen = menu.profile.gen;
    if (cur && savedGen && (['seed', 'theme', 'len', 'style'] as const).some((key) => savedGen[key]
      !== cur.gen![key])) menu.api.genStage(savedGen);
  }
  const grid = addElement(panel, 'div', '', 'grid'), venues = new Set<string>();
  for (const section of sectionsOf(cat, levelsOfCat(cat))) {
    if (section.name) addElement(grid, 'div', section.name, 'sect');
    for (const level of section.levels) {
      const layouts = layoutsOf(level, cat);
      if (layouts.length < 2) addTrackCard(menu, grid, level);
      else if (!venues.has(level.venue!)) {
        venues.add(level.venue!);
        addVenueCard(menu, grid, cat, layouts);
      }
    }
  }
  const row = addElement(panel, 'div', '', 'row');
  addButton(menu, row, '◀ TYPES', () => showTrackSelect(menu));
}

/**
 * TEST MODE step 1c: one venue's layouts in a category, then a layout's setup.
 * @param menu the menu context
 * @param cat the category id (CATS)
 * @param venue the venue (Level.venue)
 */
export function showLayoutList(menu: Menu, cat: string, venue: string) {
  const panel = addPane(menu, true);
  addElement(panel, 'h2', 'TEST MODE · ' + venue.toUpperCase());
  addElement(panel, 'div', 'CHOOSE A LAYOUT', 'sub');
  menu.thumbs = menu.api.thumbs();
  const grid = addElement(panel, 'div', '', 'grid');
  for (const level of levelsOfCat(cat).filter((entry) => entry.venue === venue)) {
    addTrackCard(menu, grid, level);
  }
  const row = addElement(panel, 'div', '', 'row');
  addButton(menu, row, '◀ TRACKS', () => showTrackList(menu, cat));
}

/**
 * Back from a level's setup: to its venue's layouts, else to the track list it was chosen from.
 * @param menu the menu context
 * @param level the level
 */
export function backToTracks(menu: Menu, level: Level) {
  // (the endless road back to its roads)
  if (level.endless) {
    showRoadList(menu, level.scenery || menu.profile.hwScenery || 'countryside');
    return;
  }
  const cat = menu.profile.lastCat || menuCatOf(level);
  if (layoutsOf(level, cat).length > 1) showLayoutList(menu, cat, level.venue!);
  else showTrackList(menu, cat);
}

/**
 * GENERATOR SETUP (user: procedural point-to-point stages): THEME, LENGTH, CORNERS,
 * SEED (◀ ▶ / NEW STAGE), the road map; every change regenerates (≤ ~0.5 s) and the setup
 * reopens on the new stage. Remembered in profile.gen.
 * @param menu the menu context
 * @param panel the setup pane
 * @param level the generated level
 */
export function addGenRows(menu: Menu, panel: HTMLElement, level: Level) {
  const gen = { ...level.gen! };
  const map = trackCanvas(document.createElement('canvas'));
  map.width = 320;
  map.height = 200;
  map.style.cssText = 'width:100%;border:2px solid #000;image-rendering:pixelated;margin:4px 0';
  panel.appendChild(map);
  drawRoadMap(map, level);
  addElement(panel, 'div',
    `${THEME_NAMES[gen.theme].name} · ${level.gen!.km!.toFixed(2)} KM · SEED ${gen.seed}`, 'sub');
  const regen = (changes: Partial<StageRecipe>) => {
    Object.assign(gen, changes);
  menu.profile.gen = { theme: gen.theme, len: gen.len, style: gen.style, seed: gen.seed };
  saveProfile(menu.profile);
  const newLevel = menu.api.genStage(gen);
  menu.profile.lastLevel = newLevel.id;
  saveProfile(menu.profile);
  showSetup(menu, newLevel);
  };
  const row = (opts: [string, string][], cur: string, key: keyof StageRecipe) => {
    const rowEl = addElement(panel, 'div', '', 'row');
  for (const [value, label] of opts) addButton(menu, rowEl, label,
    () => regen({ [key]: value } as Partial<StageRecipe>),
      value === cur ? 'on' : '');
  };
  row(Object.entries(THEME_NAMES).map(([key, theme]) => [key, theme.name.split(' ')[0]]), gen.theme,
    'theme');
  row(Object.keys(LENGTHS).map((key): [string, string] => [key, key.toUpperCase()]), gen.len,
    'len');
  row([['flowing', 'FLOWING'], ['mixed', 'MIXED'], ['tight', 'TIGHT']], gen.style, 'style');
  const seedRow = addElement(panel, 'div', '', 'row');
  addButton(menu, seedRow, '◀', () => regen({ seed: Math.max(1, gen.seed - 1) }));
  addButton(menu, seedRow, '▶', () => regen({ seed: gen.seed + 1 }));
  addButton(menu, seedRow, 'NEW STAGE 🎲', () => regen({
    seed: 1 + Math.floor(Math.random() * 99999) }), 'go');
}
