// hud/hudpalette.ts - THE HUD'S COLOUR TABLE, one place for every colour the in-race HUD draws with
// (CLAUDE.md §5: colours carry meaning from one small table): option A "LIGHTNING LEADS", the
// menu's scheme - lightning blue for what is live and good, orange for labels, white for values,
// greys for the rest, the menu's near-black panels with their pixel bevel. HUDCOL is the table in
// use; it is read at draw time, so a tool may set a key on it. The world's own colours
// (world/colours.ts COL) are never changed: only the HUD's reading of them.

/** Every colour the HUD draws with. */
export interface HudPalette {
  panelFill: string; stripFill: string; buttonFill: string; pedalFill: string;
  cardFill: string; cardFillDeep: string; devFill: string; panelEdge: string; cardEdge: string;
  // the bars' empty wells: the rev bar's, the gauge strips'
  revWell: string; gaugeWell: string;
  // text: a button's, a value's (speed, times), a label's (STAGE, LAP), a secondary one's
  text: string; value: string; label: string; dim: string;
  // meaning: live and good, a warning, danger, far below the range, a little below it
  live: string; warn: string; danger: string; cold: string; cool: string;
  mute: string; gold: string;
  // the speedo: the rev bar, its redline mark, the colour of text on a lit or flashing fill
  rev: string; revMark: string; onLive: string; onWarn: string; onLit: string;
  // 'r,g,b' of the aid flash and of the damage tint's red; the lit fills
  flashRgb: string; damageRgb: string; aidOn: string; pedalGas: string; pedalBrake: string;
  pedalHand: string; indicatorLit: string; lightsLit: string; coneFill: string;
  // text of the ?dev=1 readout; the FPS counter's three states
  devText: string; fpsOk: string; fpsMid: string; fpsLow: string;
  // the start lights' GO, its glow; the notice card's good and bad
  goLight: string; goGlow: string; noticeGood: string; noticeBad: string; noticeBadEdge: string;
  fine: string;
  // the speed camera's card, the heat's stars
  cameraEdge: string; cameraTitle: string; heatOn: string; heatOff: string; heatRim: string;
  heatOnEdge: string;
  // the chequered flag's words and the pole's ball
  flagText: string;
  // the low-range lever: its knob's shade in low, its slot when a pull is refused
  lowShade: string; lowRefused: string;
  // the minimap's own marks: your arrow, the progress bar, a petrol pump
  mapArrow: string; mapProgress: string; mapPump: string;
  // the compass: ink, face, needle head and tail, the gate tick
  compassInk: string; compassPaper: string; compassNeedle: string; compassTail: string;
  compassHint: string;
}

export const LIGHTNING: HudPalette = {
  panelFill: '#120e12', stripFill: '#120e12', buttonFill: '#120e12',
  pedalFill: 'rgba(18,14,18,0.82)', cardFill: '#120e12', cardFillDeep: '#120e12',
  devFill: '#120e12', panelEdge: '#2c2128', cardEdge: '#2c2128',
  revWell: '#2c2128', gaugeWell: '#2c2128',
  text: '#f6eee6', value: '#ffffff', label: '#ff7a2a', dim: '#9aa0aa',
  live: '#4fd8ff', warn: '#ff9a50', danger: '#ff3a2a', cold: '#8f949c', cool: '#aab0b8',
  mute: '#ff7a2a', gold: '#f2c21b',
  rev: '#35c4ff', revMark: '#ff4a1a', onLive: '#120e12', onWarn: '#120e12', onLit: '#120e12',
  flashRgb: '255,154,80', damageRgb: '255,58,42', aidOn: 'rgba(79,216,255,0.92)',
  pedalGas: 'rgba(79,216,255,0.92)', pedalBrake: 'rgba(255,58,42,0.92)',
  pedalHand: 'rgba(255,154,80,0.92)', indicatorLit: 'rgba(255,154,80,0.95)',
  lightsLit: 'rgba(242,230,170,0.92)', coneFill: '#ff7a2a',
  devText: '#4fd8ff', fpsOk: '#d8dbe0', fpsMid: '#ff9a50', fpsLow: '#ff3a2a',
  goLight: '#4fd8ff', goGlow: 'rgba(79,216,255,0.35)', noticeGood: '#4fd8ff',
  noticeBad: '#ff3a2a', noticeBadEdge: '#ff3a2a', fine: '#ff3a2a',
  cameraEdge: '#ff9a50', cameraTitle: '#ff9a50', heatOn: '#ff9a50',
  heatOff: '#120e12', heatRim: 'rgba(255,154,80,0.7)', heatOnEdge: '#000000',
  flagText: '#ff7a2a',
  lowShade: '#1f8fb8', lowRefused: '#7a3d12',
  mapArrow: '#ff7a2a', mapProgress: '#ff7a2a', mapPump: '#ff9a50',
  compassInk: '#1b1414', compassPaper: 'rgba(246,238,230,0.95)', compassNeedle: '#ff4a1a',
  compassTail: '#ffffff', compassHint: '#e0a010',
};

// the table in use (a copy: a tool may set a key on it)
export const HUDCOL: HudPalette = { ...LIGHTNING };

/** The tyre wear colours of the diagram, in the table in use (physics/tyrewear.ts wearColour). */
export const wearColours = () => ({ live: HUDCOL.live, warn: HUDCOL.warn, danger: HUDCOL.danger });
