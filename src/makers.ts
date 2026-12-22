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
  // with no emblem yet (the next emblem sheet)
  { id: 'formula', name: 'FORMULA', emblem: null, colours: null },
  { id: 'naffcar', name: 'NAFFCAR', emblem: null, colours: null },
  { id: 'ace', name: 'ACE', emblem: null, colours: null },
  { id: 'strange', name: 'STRANGE', emblem: null, colours: null },
  { id: 'teslur', name: 'TESLUR', emblem: null, colours: null },
  { id: 'rebelion', name: 'REBELION', emblem: null, colours: null },
  { id: 'skool', name: 'SKOOL', emblem: null, colours: null },
  { id: 'scanyah', name: 'SCANYAH', emblem: null, colours: null },
  { id: 'olsbugs', name: 'OLSBUGS', emblem: null, colours: null },
  { id: 'larder', name: 'LARDER', emblem: null, colours: null },
  { id: 'sarb', name: 'SARB', emblem: null, colours: null },
  { id: 'trabunt', name: 'TRABUNT', emblem: null, colours: null },
  { id: 'alexandar', name: 'ALEXANDAR', emblem: null, colours: null },
  { id: 'smurt', name: 'SMURT', emblem: null, colours: null },
  { id: 'kamass', name: 'KAMASS', emblem: null, colours: null },
  { id: 'alpharomero', name: 'ALPHA ROMERO', emblem: null, colours: null },
  { id: 'stadyum', name: 'STADYUM', emblem: null, colours: null },
  { id: 'gravedigga', name: 'GRAVEDIGGA', emblem: null, colours: null },
  { id: 'lotuss', name: 'LOTUSS', emblem: null, colours: null },
  { id: 'bak', name: 'BAK', emblem: null, colours: null },
  { id: 'torrorossa', name: 'TORO ROSSA', emblem: null, colours: null },
  { id: 'willums', name: 'WILLUMS', emblem: null, colours: null },
  { id: 'forceindya', name: 'FORCE INDYA', emblem: null, colours: null },
  { id: 'jagwar', name: 'JAGWAR', emblem: null, colours: null },
  { id: 'sowbermershady', name: 'SOWBER-MERSHADY', emblem: null, colours: null },
  { id: 'bigfut', name: 'BIGFUT', emblem: null, colours: null },
  { id: 'fent', name: 'FENT', emblem: null, colours: null },
  { id: 'massie', name: 'MASSIE', emblem: null, colours: null },
  { id: 'eltorro', name: 'EL TORRO', emblem: null, colours: null },
  { id: 'jondear', name: 'JON DEAR', emblem: null, colours: null },
  { id: 'bentlee', name: 'BENTLEE', emblem: null, colours: null },
] as const satisfies readonly Maker[];

/** A maker id: a row of MAKERS. */
export type MakerId = typeof MAKERS[number]['id'];
