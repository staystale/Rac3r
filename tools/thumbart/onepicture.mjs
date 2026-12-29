// tools/thumbart/onepicture.mjs - ONE PICTURE PER TRACK (owner 12-16: "no two tracks use the same
// image, unless they are part of the same track"): each picture covers exactly one track, meaning
// one venue (its layouts), one rally (the stages of one rally), or a declared same-road group.
// A level's track is its group below, else its venue, else itself; a picture whose levels belong to
// more than one track fails.

// level id -> the track it is part of, where the venue says otherwise (or has none)
export const SAME_TRACK = {
  // one road cut in two
  'turini-1': 'turini', 'turini-2': 'turini',
  // the six stages of one rally
  'dakar-1': 'dakar', 'dakar-2': 'dakar', 'dakar-3': 'dakar', 'dakar-4': 'dakar',
  'dakar-5': 'dakar', 'dakar-6': 'dakar',
  // the Wembley tracks: one design, the oval image (owner 12-16)
  wobbly: 'wobbly', 'sst-wobbly': 'wobbly', oldwobbly: 'wobbly',
  // Slidden Hill's rallycross and drift layouts
  'slidden-hill': 'slidden', 'slidden-drift': 'slidden',
  // the Knobhill menu entry and its circuit
  knobhill: 'knobhill', 'knobhill-circuit': 'knobhill', 'knobhill-drift': 'knobhill',
  // the three tracks round the Carstle (one castle, one picture)
  'storyhub-carstle-a-track': 'carstle', 'storyhub-carstle-b-track': 'carstle',
  'storyhub-carstle-c-track': 'carstle',
};

/**
 * The pictures that cover more than one track.
 * @param of level id -> picture id
 * @param levels the levels ({ id, venue })
 * @returns one line per picture shared by unrelated tracks (empty when all is well)
 */
export function sharedPictures(of, levels) {
  const venueOf = new Map(levels.map((level) => [level.id, level.venue]));
  const tracks = new Map();
  for (const [levelId, pictureId] of Object.entries(of)) {
    // an endless-road scenery card is not a level
    if (!venueOf.has(levelId)) continue;
    const track = SAME_TRACK[levelId] || venueOf.get(levelId) || levelId;
    if (!tracks.has(pictureId)) tracks.set(pictureId, new Map());
    const list = tracks.get(pictureId);
    list.set(track, [...(list.get(track) || []), levelId]);
  }
  return [...tracks].filter(([, list]) => list.size > 1).map(([pictureId, list]) =>
    `${pictureId} is shared by ${[...list.values()].map((ids) => ids.join('+')).join(' and ')}`);
}
