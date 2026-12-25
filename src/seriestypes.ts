// seriestypes.ts - SERIES ENTRY BY SPEC, the TYPE rule (?upvariety): the body types a race series
// takes besides the types its own builds have (carclass.ts: a road version's road type). A car's
// type is its road class's (Hatch, Saloon, Estate, Sports, Lightweight, Supercar, Muscle ...) and
// never changes with upgrades. Keys are "family/class label". The allowances are what the real
// series' rules take (EST, owner to confirm); a series not listed takes only its builds' types.
export const SERIES_TYPES: Record<string, string[]> = {
  // GT3: GT coupes and sports / supercars (not a lightweight roadster, a hatch or a saloon)
  'gt/GT3': ['Sports', 'Supercar'],
  // BTCC: touring saloons, hatchbacks and estates (the NGTC rules take any body)
  'touring/BTCC': ['Saloon', 'Hatch', 'Estate'],
  // R1 club, Rally4 / R2, Kit car, Super 1600, the 4WD turbos: hatchbacks (a small saloon where
  // the real class takes one: the Kit car and R2 allow them)
  'rally/Rally up to 1.2 L': ['Hatch'],
  'rally/Junior rally up to 1.2 L': ['Hatch'],
  'rally/Rally4 / R2': ['Hatch', 'Saloon'],
  'rally/Kit car 1.5-1.6 L': ['Hatch', 'Saloon'],
  'rally/Kit car 2.0 L': ['Hatch', 'Saloon', 'Sports'],
  // (the Evo and the Impreza are saloons, the Celica a sports coupe)
  'rally/4WD turbo': ['Hatch', 'Saloon', 'Sports'],
  // WRC: the 4WD turbos' bodies and the SUV (the Countryman)
  'rally/WRC': ['Hatch', 'Saloon', 'Sports', 'SUV'],
  'rx/Super 1600': ['Hatch'],
  // Group B: the types its own cars are (the 037 and the Manta are coupes, the others hatches)
  'rally/Group B': ['Hatch', 'Sports'],
  // RX Supercar: hatchbacks, saloons, coupes and SUVs (RX allows any body of a road car)
  'rx/Supercar': ['Hatch', 'Saloon', 'Sports', 'SUV'],
  // Folkrace: any cheap road car
  'rx/Folkrace': ['Hatch', 'Saloon', 'Estate'],
  // Pro drift: rear-drive sports cars and saloons (the drive rule gates the rest)
  'drift/Pro': ['Sports', 'Saloon'],
};
