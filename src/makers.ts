// makers.ts - THE CAR MAKERS: one id for each make, on every roster car (RosterRow.maker). The
// maker's emblem is the SPONSOR_BRANDS row of the same id (src/sponsors.ts, its sticker and board
// art, shown name and approval); a maker with no art yet has emblem null and its own name. A team
// that is also a sponsor is the same id (redbullock). Colours: [the board's plate, the board's
// name tone] from the emblem's design (tools/sponsorart/brands); null until the art is drawn.
// A race version has no row of its own: it takes its road car's maker (raceversions.ts roadIdOf).

/** One car maker. */
export interface Maker {
  id: string;
  // the shown name, only for a maker with no emblem (an emblem's name is its brand's)
  name?: string;
  // the SPONSOR_BRANDS id of its emblem, or null while it has none
  emblem: string | null;
  colours: readonly [string, string] | null;
}

export const MAKERS = [
  // with an emblem
  { id: 'fjord', emblem: 'fjord', colours: ['#17306e', '#7fb8e8'] },
  { id: 'nissun', emblem: 'nissun', colours: ['#1d2028', '#f77a14'] },
  { id: 'lamburghini', emblem: 'lamburghini', colours: ['#1a1b20', '#e8b21c'] },
  { id: 'jcbee', emblem: 'jcbee', colours: ['#1b1b1f', '#f7c81e'] },
  { id: 'redbullock', emblem: 'redbullock', colours: ['#1d2a5c', '#d8262d'] },
  { id: 'vaxhaul', emblem: 'vaxhaul', colours: ['#c8202c', '#d8262d'] },
  { id: 'pugoat', emblem: 'pugoat', colours: ['#2a4fa8', '#f0c030'] },
  { id: 'subaroo', emblem: 'subaroo', colours: ['#1d3f9a', '#f7c81e'] },
  { id: 'toyoter', emblem: 'toyoter', colours: ['#c8202c', '#fbfcfe'] },
  { id: 'honder', emblem: 'honder', colours: ['#2a2d34', '#d8262d'] },
  { id: 'renolt', emblem: 'renolt', colours: ['#2a56c8', '#f7c81e'] },
  { id: 'skode', emblem: 'skode', colours: ['#1f6a3a', '#9fe8b0'] },
  { id: 'folksvagon', emblem: 'folksvagon', colours: ['#2a56c8', '#fbfcfe'] },
  { id: 'bmv', emblem: 'bmv', colours: ['#1d2028', '#2a7be0'] },
  { id: 'ordi', emblem: 'ordi', colours: ['#9aa1ad', '#2c3442'] },
  { id: 'volvoh', emblem: 'volvoh', colours: ['#1b2a4a', '#c8d0dc'] },
  { id: 'chevvy', emblem: 'chevvy', colours: ['#7a5a10', '#f0c030'] },
  { id: 'minnie', emblem: 'minnie', colours: ['#1d2028', '#c8d0dc'] },
  { id: 'fyat', emblem: 'fyat', colours: ['#c8202c', '#fbfcfe'] },
  { id: 'dyehatsu', emblem: 'dyehatsu', colours: ['#e8e4f0', '#2a2d34'] },
  { id: 'suzooki', emblem: 'suzooki', colours: ['#2a56c8', '#fbfcfe'] },
  { id: 'hiyundai', emblem: 'hiyundai', colours: ['#1d3f9a', '#fbfcfe'] },
  { id: 'lunchia', emblem: 'lunchia', colours: ['#2a56c8', '#fbfcfe'] },
  { id: 'citrone', emblem: 'citrone', colours: ['#1f7a4a', '#f7d41e'] },
  { id: 'mershady', emblem: 'mershady', colours: ['#2a2d34', '#c8d0dc'] },
  { id: 'kiya', emblem: 'kiya', colours: ['#c8202c', '#fbfcfe'] },
  { id: 'porch', emblem: 'porch', colours: ['#1d2028', '#e8b020'] },
  { id: 'caterpillar', emblem: 'caterpillar', colours: ['#f7c81e', '#1f6a3a'] },
  { id: 'aerial', emblem: 'aerial', colours: ['#2a2d34', '#7fd8ff'] },
  { id: 'maclaren', emblem: 'maclaren', colours: ['#f47b20', '#1d2028'] },
  { id: 'freeari', emblem: 'freeari', colours: ['#f7c81e', '#2a2d34'] },
  { id: 'astonmartyr', emblem: 'astonmartyr', colours: ['#1f6a3a', '#f7d84a'] },
  { id: 'lendrover', emblem: 'lendrover', colours: ['#1f5a3a', '#fbfcfe'] },
  { id: 'darcia', emblem: 'darcia', colours: ['#2a4fa8', '#fbfcfe'] },
  { id: 'mitsubushy', emblem: 'mitsubushy', colours: ['#c8202c', '#fbfcfe'] },
  { id: 'madza', emblem: 'madza', colours: ['#2a2d4a', '#d8262d'] },
  { id: 'seat', emblem: 'seat', colours: ['#f47b20', '#1d2028'] },
  { id: 'emgee', emblem: 'emgee', colours: ['#c8202c', '#fbfcfe'] },
  { id: 'doge', emblem: 'doge', colours: ['#2a56c8', '#fbfcfe'] },
  { id: 'teslur', emblem: 'teslur', colours: ['#1d2028', '#d8262d'] },
  { id: 'jagwar', emblem: 'jagwar', colours: ['#1d5a34', '#f4efe0'] },
  { id: 'lotuss', emblem: 'lotuss', colours: ['#1f6a3a', '#f7d41e'] },
  { id: 'bentlee', emblem: 'bentlee', colours: ['#14301f', '#c8d0dc'] },
  { id: 'sarb', emblem: 'sarb', colours: ['#1d3f9a', '#c8d0dc'] },
  { id: 'trabunt', emblem: 'trabunt', colours: ['#9fd0f0', '#fbfcfe'] },
  { id: 'smurt', emblem: 'smurt', colours: ['#7a828f', '#f7d41e'] },
  { id: 'scanyah', emblem: 'scanyah', colours: ['#1d3f9a', '#f7c81e'] },
  { id: 'kamass', emblem: 'kamass', colours: ['#2a56c8', '#f47b20'] },
  { id: 'fent', emblem: 'fent', colours: ['#1f6a3a', '#ff5a4a'] },
  { id: 'massie', emblem: 'massie', colours: ['#c8202c', '#dfe4ec'] },
  { id: 'ace', emblem: 'ace', colours: ['#c8202c', '#f4efe0'] },
  { id: 'alpharomero', emblem: 'alpharomero', colours: ['#1f5a2e', '#ff8a90'] },
  { id: 'olsbugs', emblem: 'olsbugs', colours: ['#1d2028', '#d8262d'] },
  { id: 'larder', emblem: 'larder', colours: ['#e8e4f0', '#2a56c8'] },
  { id: 'alexandar', emblem: 'alexandar', colours: ['#1d3f9a', '#fbfcfe'] },
  { id: 'stadyum', emblem: 'stadyum', colours: ['#c8202c', '#fbfcfe'] },
  { id: 'gravedigga', emblem: 'gravedigga', colours: ['#15171c', '#39ff3a'] },
  { id: 'bigfut', emblem: 'bigfut', colours: ['#2a56c8', '#ff4a4a'] },
  { id: 'eltorro', emblem: 'eltorro', colours: ['#15171c', '#e8262d'] },
  { id: 'jondear', emblem: 'jondear', colours: ['#2a7a2a', '#f7d41e'] },
  { id: 'bak', emblem: 'bak', colours: ['#7a828f', '#d8262d'] },
  { id: 'rebelion', emblem: 'rebelion', colours: ['#15171c', '#d8262d'] },
  { id: 'skool', emblem: 'skool', colours: ['#f7c81e', '#1d2028'] },
  { id: 'torrorossa', emblem: 'torrorossa', colours: ['#1d3f9a', '#ff4a3a'] },
  { id: 'willums', emblem: 'willums', colours: ['#2a56c8', '#fbfcfe'] },
  { id: 'forceindya', emblem: 'forceindya', colours: ['#1f6a3a', '#ff9a30'] },
  { id: 'dalara', emblem: 'dalara', colours: ['#1b3a7a', '#fbfcfe'] },
  { id: 'naffcar', emblem: 'naffcar', colours: ['#f7c81e', '#1d2028'] },
  // with no art yet: their own names
  { id: 'normal', name: 'NORMAL', emblem: null, colours: null },
  { id: 'ohsella', name: 'OH-SELLA', emblem: null, colours: null },
] as const satisfies readonly Maker[];

/** A maker id: a row of MAKERS. */
export type MakerId = typeof MAKERS[number]['id'];
