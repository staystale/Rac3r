# WRC stage 14: Estonia (Rally Estonia) - plan, 12-14

The last of the owner's nine rallies: the fast flat-ish gravel of south Estonia around Otepaa and Elva,
pine and birch forest and open fields, low crests that throw the cars. Behind `?estonia=1`. Same builder
and trace tool as Fafe, Condor, Corsica, Mexico, Japan and Croatia; the jump mechanism of Fafe and
Ouninpohja.

## The real stage and the section used (ASSUMED: the owner cannot check, so I chose)
The map data holds no named stage road. The road used is the Tartu-county gravel road Veski - Prangli
(ref 18135, OSM highway=tertiary, surface=gravel) and the start of the road Kõrgemäe (unclassified,
compacted): OSM ways 41809880, 1294723531, 1294723532, 1187910747, east of Elva near Kambja (58.17 N
26.77 E). The course skips the first 0.9 km: 5.3 km real, 2.65 km at half scale, in the chain's own
direction (from the Veski end towards the south east). Section, direction, width (6.5 m: as the other WRC
stages; an Estonian gravel county road is 6-8 m) and the stage's identity are ASSUMED.
How it was chosen: 4 to 6 km windows of the gravel (tertiary / unclassified, gravel / unpaved /
compacted) roads of the Otepaa - Elva area (58.0-58.35 N, 26.0-26.8 E) were chained (52 chains over
4 km), ten of the longest given their EU-DEM heights, and each window scored for crests: smoothed height
minus the mean of the height 100 m either side (a crest of the profile the trace keeps), summed over the
crests over 1.2 m, with the hairpins and the steepest 100 m. The Veski - Prangli chain won (5 crests
1.1-3.4 m in 5 km, 7.7 % steepest 100 m smoothed), then Vissi - Vooreküla and Neeruti - Makita. The first
cut (from 2.6 km) ran into a four-hairpin jog at 6.3-6.5 km of the chain (a village kink in the map, not a
fast road): the course is cut before it.

## Map data
`tools/wrcstagetrace.mjs estonia`: `tools/venues/estonia.osm.json` ((c) OpenStreetMap contributors,
ODbL), `estonia.elev.json` (EU-DEM 25 m, Copernicus, via Open Topo Data); half scale, smoothed, no hairpin
(none under the fold radius) -> `src/world/levels/venues/estonia.ts`. Mean grade 0.1 %, 100 m steepest 7.7 %
(smoothed), 10 m steepest 8.0 % after flattenHairpinRise, none over 15 %.

## Reused and new
Reused: `wrcstage.ts` (the stage dressing, run-up, finish, stop zone, ghost segment), `wrcscatter.ts`
(scatterBeside, crowdsBeside, cactusBeside as hay bales), gravel, the rally bushes, the jump crest system
of `ouninpohjadress.ts`. New: `estonia.ts`, `estoniadress.ts` (a plan), and in `ouninpohjadress.ts` two
OPTIONAL fields of a Jump (`straightR`, `apartM`: placeJumps' straight-road rule and 400 m spacing loosened
per jump; every other stage passes none and is as before). Needed because this road bends all the way
(radius 50-80 m over 40 m): under Ouninpohja's rules only one of five crests could be placed.

## Jumps
Authored humps added to the traced heights where the DEM shows crests (game m 700, 1000, 1200, 1556, 1924,
2264), each slid to the nearest stretch of radius over 100 m, at least 330 m apart: road m 700 (1.2 m,
half length 28), 1050 (1.8, 26), 1500 (2.4, 24), 1940 (3.0, 22), 2400 (3.4, 22): a gentle one first, the
last the biggest. Spectators on the crest and the landing; no tree within 26 m of the road from 60 m before
to 110 m past each crest.

## Dressing and markings
Gravel over grass, no painted lines (as Fafe and Ouninpohja). Forest: a try every 2 m each side, 85 % set a
tree of 3.6 to 5.8 m (55 % pines, the rest birch / broadleaf: the game has no separate birch, the leafy tree
is the birch), from 5 m past the edge over 38 m, crowded to the road (nearBias 2.4); a few grey boulders;
three open fields (road m 330-520, 1290-1470, 2060-2200) where the trees stand back and round bales (loose)
lie; crowds every 420 m.

## Fairness rules kept
Trees, rocks no nearer than 5 m to the edge, canopy clear of the road; 6.5 m road; no cliff; crests at a
bend radius of at least 100 m; the landing clear of trees.

## Weather
Climate `warm` (the game's no-snow, summer climate; the Finland stage Ouninpohja is unlisted = `north`;
Estonia's rally is run in July).

## CLAUDE.md section 6
1 reference: Rally Estonia's gravel, OSM + EU-DEM. 2 time of day: 14:00. 3 features: fast gravel, five
jumps, pine and birch forest, fields. 4 meant to fail you at: flat out over a crest and landing late for
the bend after it. 5 risky bonus: none (the clock). 6 surface: gravel over grass.

## Owner questions
1. Section and direction (ASSUMED). 2. Name (PROPOSED parody "Estonian Lift-Off"). 3. Width 6.5 m.
4. Jumps: more or fewer, bigger or smaller (5, 1.2 to 3.4 m). 5. The trees: denser or further?
