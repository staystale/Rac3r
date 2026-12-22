// Colour language (CLAUDE.md §4: never pick a colour ad hoc).
// an event's pennants and flags, in turn (a grandstand's roof ridge; a stadium's flag row)
export const PENNANTS = ['#ef4444', '#3b82f6', '#eab308', '#22c55e'];
export const COL = {
  floor: '#f2f2f4',
  floorWarm: '#ececed',
  grid: '#d9d9e2',
  paint: '#b9b9c6',
  kerbA: '#d8d4cc',
  kerbB: '#b9552f',
  cone: '#f26a1b',
  coneBand: '#f4f4f6',
  coneDark: '#b8410c',
  mark: '40,38,42',        // rgb of a skid mark — dark neutral, not black, so overlaps deepen
  ink: '#2a2c33',
  inkSoft: '#7a7d88',
  hud: '#1b1d22',
  hudText: '#e8e8ee',
  warn: '#e8a13a',
  danger: '#d8453c',
  live: '#4cc2a0',
  cold: '#5b8fd6',         // freezing: ice forms (tyres far below their window, the track below 0)
  cool: '#7fb6c9',         // cool: below the working range
  gravel: '#cfc6b4',       // the gravel trap. Warm and dead-looking against the cold lab floor.
  rally: '#c2b49a',        // rally-stage gravel — a touch browner, so the two read as different
                           // things
  rallyGrit: '#a8987c',
  rallyDark: '#8e8066',
  gravelDark: '#a3977f',
  racetarmac: '#2d303a',   // dark competition circuit asphalt (rich contrast against black tyres)
  dirt: '#8a6e50',         // warm earth brown
  dirtGrit: '#74593d',
  dirtDark: '#5d4329',
  tarmac: '#3a3c46',       // authentic dark road asphalt
  tarmacGrit: '#4e505c',
  grassLight: '#93ad72',
  grassLong: '#557239',
  grassLongDark: '#41592a',
  ice: '#cfe2ee', iceSheen: '#eaf4fa',
  snow: '#eef3f8', snowDark: '#d3dde8',
  wet: '#63656e', wetSheen: '#7b7e8a',
  mud: '#6b5644', mudDark: '#57432f',
  broken: '#9b9ca6', brokenDark: '#7e7f89',
  sand: '#ddc99e', sandDark: '#c4ae82',
  outside: '#3c4048',       // beyond the fence: nothing, and it should LOOK like nothing
  grass: '#7e9c5e',
  grassDark: '#6a8850',
  gravelGrit: '#b4a894',
  fence: '#8a8d99',
  // a police car's lamps lit, its bar unlit (still showing what it is), their night
  // glow ('r,g,b'), a lit half's white core; the heat's stars on the HUD (the speed camera card's
  // yellow)
  blues: '#5b9bff', bluesOff: '#2f4f94', bluesRgb: '91,155,255', bluesCore: '#dceaff',
  heat: '#eab308',
  // a UK police car's livery (render/carsprite.ts paintPolice): the Battenberg check's blue and
  // fluorescent yellow, its white body and roof, the roof number's black
  battenBlue: '#1f4fc4', hiVis: '#d4ec1c', policeWhite: '#f2f2ee', roofNumber: '#14161b',
  fencePost: '#5f626d',
  // a petrol station's pump on the highway's minimap (hud/minimapHighway.ts)
  mapFuel: '#3faa4c',
  // a road sign's white: the highway's chevron boards' chevrons (highway/chevrons.ts)
  signWhite: '#efefea',
  // the highways' crash-cushion barrels (highway/cushions.ts): the roadside barrel's blue on the
  // countryside, the rally boards' yellow on Deaf Valley
  cushionBlue: '#2b56b5',
  cushionYellow: '#f2c21b',
  // a learner's L plate and roof sign (render/lplates.ts): the red of the L
  learnerRed: '#d4202c',
  // the game's theme (the logo's): its ember orange and electric blue - the menu's accent and its
  // "better" (menu/palette.ts); your pit box (render/pitbox.ts): orange, flashing blue once parked
  theme: '#ff7a2a', themeBlue: '#4fd8ff',
  // the Story fly's clouds (game/transitclouds.ts), lit from the top left in stepped bands: the
  // sunlit top, the body, the rim and the shaded underside; their shadow on the ground (rgba) and
  // the haze the ground is seen through from that high (rgba)
  cloudLit: '#ffffff', cloud: '#eef2f7', cloudRim: '#d5dde8', cloudShade: '#b9c4d3',
  cloudShadow: 'rgba(28,38,52,0.24)', cloudHaze: 'rgba(214,228,240,0.22)',
};
