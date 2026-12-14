# RAC3R - open work

Only what still needs looking at: what is on the phone now, what is being built, what is open.
Finished work (passed, defaulted, dropped, superseded, with its measured numbers and the owner's
verdicts) is in `TODO-DONE.md` and git; the owner's rules, decisions and lessons are in `NOTES.md`.

## 0. NOW AND NEXT (12-14 day) - the order of work; details in the entries below

RUNNING: BY worker/parkedsys (one parked-vehicle system ?parkedsys: plan docs/specs/parked-vehicles.md approved; foreman decisions: parked lights none, damage still steams, silent 1 s start for now (a start sound would go to the owner), possession step 6 only after 1-5 are clean); BX worker/menufix (race number plain, one SAVE, PEN "-", BEST hidden portrait, ?wrclabel); BW worker/pass1214 (the 27 owner-passed switches made default, [sim][world][look]);
MERGED 12-14 (behind switches, on the owner's link): ?nookwedge + ?dirtbank (entry BUGS; dirtbank kept by
the owner), car batch 14 (PASSED, now the DEFAULT), ?loadall + ?loadtips (23 tips), ?freetrailer +
?rolledcar + ?rigputback (COLLISIONS), ?dakar456 (Dakar 4-6), ?fafe + ?panzer (WRC), ?lplates/?lroof
(design PASSED; wired with the Test Centre), ?tcpark (AI forward parking: 0 parked-car contacts in 12 seeds, one-way lots, one mover per lot; ring AI-AI touches remain - the learner-traffic step replaces the racing AI there), ?enginedeath + ?oillight (entry item 5), ?overbrake (entry AI OFF THE ROAD; everywhere by speed), ?lorrysounds (entry MISSING SOUNDS), ?gravelai (entry AI OFF THE ROAD), ?loosemass (COLLISIONS part 2), ?rigputback now also your own highway reset, ?condor + ?whaanga (WRC), ?names, ?tcmap (Test Centre level), ?corsica + ?mexico (WRC), ?japan + ?croatia (WRC), Test Centre fixes 1+2 (real parked car bodies, smooth roundabouts, chevrons, UK markings), ?racenum, Test Centre lamps (own 52 street lights) + ?tclicence (L plates on every car there) + ?markcull (pixel-identical; NO frame gain measured on the loaded laptop - not to be passed until measured). PASSED + DEFAULT: walkstyle.
NEXT: Test Centre learner traffic + give-way (?tctraffic) after BQ's parking (same AI code);  tracks.
FOR THE OWNER: sounds on _listen/missing-sounds (AV: engine death 1-3, air brake 1-3, reverse beep
1-4: PICKED 12-14); HILLS: owner leave Spikes Peak.
MERGED TONIGHT, FOR THE MORNING LINK: stubtuck rigs, draworder, jokercost + jokeridx, resultspen,
chevronsound (+ the report's sound line), menudenied.

ON THE OWNER'S PHONE (link: ?stubtuck=1&turinirework=1&report=1): turinirework (two stages, grade
0.35 - the 4WD WRZ on stock tyres is on the edge of the 710-880 m ramp; &turinigrade=0.3 to compare),
stubtuck (cars; lorries/trailers with AP).

PASSED 12-13 and made default today: soundlevels, oiltanker, rigstart, rigfollow, airework (TODO-DONE).
PROOF DONE (12-13 23:30, PC, markers): airework ON at 7db72119 simhash b78975f4... = 9c283cb7 default b78975f4... SAME (the earlier run's save half had not run).

QUEUE, IN ORDER (start each as a slot frees):
1-3. Greyed-out tone, results table, silent chevron - MERGED (?menudenied, ?resultspen, ?chevronsound).
4. Missing sounds: obvious gaps only - penalty = denied tone B, engine dying (pops + grey/black smoke,
   engine sound stops, no starter), lorry air brake (a puncture hiss), reverse beeper (synth
   candidates); every sound to the owner, one button each (entry MISSING SOUNDS).
5. Engine dies on SEVERE damage: plan with the owner first (entry in DEMOLITION DERBY / engine).
   PLAN OK'D BY THE OWNER 12-14 ("yes, build it"): BUILT, behind ?enginedeath=1 and ?oillight=1 (testlist; ENGINE.md "ENGINE DEATH"): neither rule fired in 20 AI races (154 car races); a head-on at 100 km/h kills a front-engined car. Awaits the owner's phone test; the oil light is amber at the first leak (a one-line change to red). ALSO (owner 12-14): the OIL warning light comes on AS SOON AS oil starts leaking (clear feedback for the player); the seize does NOT come any quicker. PLAN: today a car's damage is 4 corners 0..1 (damage.ts),
   a bent front takes up to 15 % power, and only engine HEAT seizes it (engineheat.ts engSeized: power
   0, needle drops, engine light S, RESET mends). SEVERE = (a) the engine's corner (the front pair, or
   the rear pair for a car whose carbits.ts look says engine 'rear' / 'mid') crushed to 0.98
   in one hit, or (b) all four corners' mean over ~0.8 (the car "too broken"). It then goes through the
   SAME seized state (no second system): 1-2 backfire pops (the sound the owner picks), grey then
   black smoke, engine sound off, no starter. RESET mends it (as a seize) except where resets are
   limited (derby). AI: the usual short wait, then reset. Step 1 (worker, measure only): how often
   (a)/(b) fire in 20 normal AI races and in hard crashes - it must be rare in racing.
6. Hills: Acropolis + Spikes Peak grades / weather / season (0a3 HILLS); the Spikes loose-hairpin
   off-road (AI rework finding).
7. Loading screens everywhere slow, titled, with the tips line (owner-approved list + edits).
8. Collisions plan (0a3) + the Old Wobbly trailer pin giving way 4x in 40 s + the AI plan for towing
   rigs using the cab's stats alone.
9. Names: driver name in settings + thorough swear filter, AI names on results (mockup first).
10. Walkthrough restyle to the modern menu (one card before/after first).
OVERNIGHT (owner asleep): phone-report crash/part/liquid sounds + housekeeping; then if the queue is
dry: the TEST CENTRE / AI PARKING plan (map sketch, parking AI forwards/reverse/parallel, the L-plate
car picture) for the owner's morning; GAP WORK any time a slot is free: car batch 13+, WRC (9
rallies), Dakar 4-6, F1 (all but Baku), Mondello, Isle of Man, Hockenheim, Mugello, Portimao, the
Nurburgring GP layout, more hill climbs.
LATER (agreed, plan with the owner first): AI parking -> Story (driver-ed: Test Centre, 5 missions,
fail 5 = resit 5 only, L plates, licence accolade, greyed menus until the licence) -> championships ->
demolition derby (3 event types) -> multiplayer.

OWNER 12-14 EVENING PHONE TEST (pictures in chat): "basically everything passed other than my notes" -
named passes: loosemass (object weight), enginedeath + oillight, menudenied, loadall + loadtips, walkthrough,
lorrysounds; the WRC and Dakar levels "seem good". CONFIRMED 12-14 ("we can pass it all, just do the stones after"): PASS loosemass, enginedeath, oillight, menudenied, loadall, loadtips, lorrysounds, chevronsound, freetrailer, rolledcar, rigputback, nookwedge, dirtbank (folded into overbrake's ramp), overbrake, gravelai, stubtuck, draworder, jokercost, jokeridx, and the WRC stages fafe, panzer, condor, whaanga, corsica, mexico, japan, croatia - make-default job QUEUED (next worker). STAYING ON TEST: names, racenum, resultspen, tcmap/tclicence/lplates/lroof/tcpark, dakar456, batch 15, markcull, turinirework. PLANS OK'D ("all three, go"): parked-car engine-off state; results "-" for no penalty + BEST hidden in portrait; AI tuning measured vs the owner's times then the slide/drift controller (skid pan -> gravel stages -> drift events). OWNER 12-14: the slide/drift controller FIRST, then the AI tuning (after the other items), and is tuned and judged on a SELECTION OF TRACKS COVERING ALL BASES (circuits, ovals, rallycross, tarmac/gravel/snow stages, hill climbs, Dakar, highway) AND WEATHER (dry, wet/rain with puddles, snow/ice), not the WRC/Dakar stages alone.
NOTES (to build): (1) race number shows "#14" (reads like a price) - show the number only; (2) the name SAVE
below the number, one SAVE for both; (3) Test Centre parked cars start their engines when hit (exhaust smoke) -
a parked/engine-off state (plan discussed); (4) results PEN column blank reads as a spacing bug - show a mark
when no penalty; find room (long times); (5) Dakar salt lake: its pale patches must degrade by the same chance
rule as the other surfaces, and every loose surface's edge must speckle/soft-fade into its neighbour (no straight
cuts); (6) hittable pebbles/small stones missing on off-road levels (all of them); (7) AI on WRC/Dakar makes many
off-road mistakes even at the top difficulty - tune the one AI to drive at the edge, quicker, fewer mistakes,
skill-scaled; plus DRIFT: AI slide control for drift events, maybe used off-road (plan discussed); (8) oil/fluids
do not soak into soft surfaces (sand, dirt); (9) fuel/oil/milk splashes and bow waves use water's colours - each
fluid its own colours. (16, owner 12-14) STORY CAR SHOPS sell cars in ANY condition: STOCK, USED (cheaper; wear, damage, faults to fix; condition varies) and READY-BUILT (dearer, already levelled, e.g. a ready GT3) - with the Story build. OWNER 12-14: split across the right PLACES - dealerships (stock), online used-car sites, online race-car sites, and ROGER'S RACE SHOP (a garage that now and then has a few race cars, damaged or lower spec), and the like. (15, owner 12-14) CAR BATCHES 16 (drift cars: Silvia S13/S14/S15/180SX, RX-7 FD, E46, Supra, Chaser, Altezza road cars + drift-spec rows; the roster Trueno gets a drift row) and 17 (thin classes: Folkrace, Rally up to 1.2, RX Lites/F2/hillclimb specials, trophy/monster trucks; Rally4 via a NEW road car only, e.g. the Renault Twingo RS 133 + its Twingo R2 row) - OK'd as OVERNIGHT / gap work. (14, owner 12-14) race-level upgrades give race tyres + downforce (?racegrip, entry CAR BATCH 15). (11, owner 12-14) ONE PARKED-VEHICLE SYSTEM: the Test Centre's parked cars, highway cars parked on the verge, cars stopping at petrol stations, police cars waiting - one system: parked = engine off (no exhaust, no engine sound, handbrake), asleep; it can WAKE when we want an AI to take it (a petrol-station stop starts up and drives away; a waiting police car starts when a crime happens nearby; a Test Centre car leaves its bay). Replace / merge the highway's existing pieces into it (map them first). (12) fluids soak into soft ground INCLUDING the salt lake. (13) DRIFT: a DRIFT TRACK level in the track select with AI on it; the slide controller proven there; on drift tracks (only) the AI drifts as much as it can; skill = how well it drifts (angle, speed, line = the points a drift event would score) - for later drift events in Test mode and Story. NAMES: owner "make them up with our naming rule" - every PROPOSED 12-14 name is approved. (10, owner 12-14) every WRC stage labelled as WRC in the menu: menu/tracks.ts KIND - turini (+1/2), ouninpohja, sardinia, safari, acropolis, fafe, panzer, condor, whaanga, corsica, mexico, japan, croatia (+ estonia) from "RALLY STAGE · X" to "WRC · X" (with the menu fixes job, behind its switch); Killder and Sweaty Lamb are not WRC.

## 0a. OWNER PASSES 12-12 EVENING - DONE: made the default by worker S (worker/pass1212 7718269e, merged 7f502c19); entries moved to TODO-DONE.md "PASSED 12-12 EVENING". Batch 12's road cars into the highway traffic: MERGED ed18b22f behind ?b12traffic (worker V): Renolt Four 303 licensed (howrareismycar 2025 Q4) off hatch-fwd, 1 in ~135,000; Fyat Nova 500 F EST 139 (the 500 D's count; no source lists the F) off hatch-rwd, 1 in ~295,000; total weight unchanged. Owner asked for a real 500 F figure if known.

## 0a2. OWNER 12-13 MORNING

- [ ] TANKER LEAK CLICKING (owner phone 12-13: "strange repeated clicking noise even after all the liquid sounds have played and stopped when a tanker tips over and leaks ... surely the liquid should be the longest sound / only sound playing"). The phone report logs no crash/liquid voices. MERGED 6e92dd91 (worker X) ?leakclick: NOT the liquid - the PART DRIVE-OVER tick (cones/coneCar.ts hitByCar drivenOver -> notePart(obj,'over'), audiocrash part-over 0.77 s): the rolled cab and tanker lie still (~0.01 m/s) on the panels they threw, so each part re-ticked every 0.3 s cooldown FOR EVER (396 ticks in 52 s, 170 after the leak ended at 27 s). Fix: no drive-over sound from a car slower than 0.5 m/s (any car stopped on a part). On: 9 ticks, all within 2.6 s of the tip, 0 after 30 s; leak loop identical. worldhash/simhash off SAME. Wavs sent (live captures). PHONE: tip a tanker, wait out the leak - silence after.
- [ ] AI TRAILERS RANDOM (owner 12-13: "the player has a trailer, the AI should too ... not specific trailers, just the fact that they have one. They should randomize which trailer"; could not test: his link lacked &aitrailers=1). Rig-driving options question SKIPPED by the owner ("probably fine as it is", wants to see the AI race first) -> P's merged driving stays; worker/rigdrive parked. MERGED 0c58b381 (worker Y): the missing &aitrailers=1 explained it (switch off: no AI tows). Now each AI tractor (only Scanyah R450 and Volvoh FH460 can tow; the class field also draws the rigid Kamass 4326 and Mershady Unimug, which never tow) draws its own trailer from the garage TRAILER row (curtainsider + 10 CARGO_CHOICES) by the race seed (lcg, same seed same trailers); every grid slot takes the longest rig reach when any AI tows: 24 grids, columns exactly 26.34/26.37 m, least gap 2.61 m, 0 overlaps, every type seen. Walked: oval, circuit, rallycross, F1 circuit, Nordschleife tow; rally stages do not (by design); endless roads / hill climbs not tested. worldhash/simhash off SAME. PHONE: test mode, a Scanyah or Volvoh, pick a trailer, VS AI with &aitrailers=1 - the AI rigs tow mixed trailers, the grid even; AI: YOUR CAR gives 5 towing Scanyahs.
- [ ] CONTAINER BOUNCE (owner: "a container should bounce less than car on car" 0.25) -> e 0.1 inside ?loosesolid; ROLLED TRAILER WALL (owner: "ideally the same as it is sideways") -> collision follows the drawn rolled shape, ?rollwall. MERGED 7f31ada7 (worker Z): (A) CONTAINER_RESTITUTION 0.1 (cones/coneLong.ts longHit, own constant; pallets/logs/crates keep the shared RESTITUTION 0.45): hatch broadside 30 km/h recoil 2.71 -> 0.13 m/s, 50 km/h 8.0 -> 1.55 (container 1.0 -> 0.62 m/s); the 0.45 off-centre 50 km/h case was unstable (recoil up to 31 m/s, repeated contacts), 0.1 repeats exactly. (B) ?rollwall: physics/rollfoot.ts rolledFoot = the drawn rolled footprint (shared section maths render/rollsection.ts, the 12 roll pictures, wheels, aboard load) used by contact.ts carContact and cones/coneCar.ts bodyContact; at 90 deg box/curtain/loaded transporter 4.00 m (was 2.55: cars sank 0.7-0.8 m into the drawn body), tankers 3.70, military 3.55, empty transporter 3.00, flatbeds 1.8-3.9 by load (bare side was a 0.61 m invisible wall). Proof: gap to the drawn edge 0.00 m in every case; a car 0.3 m outside is free in all 48 cases; container vs rolled flatbed overlap 0. Not covered: rolled CARS keep their upright box, coneTape and track walls use the spec width. worldhash/simhash off SAME. PHONE: hit / drive beside a rolled box trailer and a rolled flatbed with &rollwall=1 - cars stop at the drawn edge, no invisible wall; a container barely bounces a car (&loosesolid=1).
- [ ] TURINI SNOWY HILLS (owner 12-13: "snowy hills on Col de Turini are too steep and slippy. I cannot get up them even in a 4-wheel drive rally car. Maybe less snow or less steep hills"). MEASURED (worker AA, worker/turinihills c90f7087, scratch only): the CAUSE is hairpinrise.ts flattenHairpinRise - it finds 26 apexes, holds +-70 m (+40 m ease) of each flat = 51 % of the road, so the whole 391 m climb lands on the other half: grades median 0, p90 27 %, max 73 %, 1205 m over 15 % (raw traced road: max 26 %, 615 m over 15 %; the real Route de Turini ~7-8 %, short bits ~14 %). Winter start = 94 % snow on the road (mu ~0.35). A stock 4WD WRZ climbs 0/14 steep stretch runs in winter (pull limit on snow ~17.5 % grade; dry 14/14); studded 7/14; RWD/FWD 0. Top-down nothing shows the slope. OPTIONS (lab predictions, winter, 4WD WRZ/studded/Delta/Quattro/RWD/FWD of 14): A same zones, climb spread evenly: max 17 %, 12/14/5/13/0/0; A2 zones +-45+30, even: max 12 %, 13/14/12/14/0/3 (hairpin leg gap 5.9 -> 7.4 m: check the demo driver + AI); A3 = A2 x 75 % climb: max 9 %; (b) less snow (all snowy levels unless per-level): 50 % cover -> WRZ 6/14; (c) A2 + 50 % snow -> every 4WD 14/14. Recommended A2 (+ wall check; fall back to A). ASKED the owner. Was: measure in the real game the grade along the stage (hairpins are flattened by hairpinrise.ts, so the straights carry the climb), the snow/ice cover the weather lays (Level.snowy), and whether a 4WD rally car can climb each steep stretch on snow / ice / dry; then PROPOSE to the owner (less snow, gentler grades, or both) with numbers before building. (My quick grade script tools/scratch/_turinigrade.mjs read the climb wrongly - not trusted.)
- [ ] PUNCTURE HISS INAUDIBLE (owner 12-13: "punctures maybe a tiny bit quiet ... I can hear the initial noise but [not] the hiss afterwards ... I asked you to make it quieter, but I can't hear it at all"). audioliquid.ts HISS_TRIM_DB -10 (owner 12-07) trims the puncture / slow puncture / blow-out tails and the slow-leak loop; tail at -10 = -49 dBFS rms (0 dB -39). Premix sent: now -10 / -6 / 0 / +4. OWNER: "all the hisses the same volume ... controlled so they play out at the same volume ... maybe how it was before to -4 dB" -> MERGED 4588c371 (worker AB) ?hissmatch: measured as played (22 kHz files on a 48 kHz context; offline model = in-game tap within 0.05 dB), today the four sit 11 dB apart (puncture -49.1, slow puncture -50.9, blow-out -39.9, slow-leak loop -39.9 dBFS); on, all four at -43.1 (HISS_LEVEL_DB -4 = the one number; HISS_MATCH_DB offsets 0 / +3.22 / -10.69 / -9.24); in-game on: -43.15 / -43.10 / -43.24 / -43.12. Puncture, slow puncture and loop ~4-6 dB louder than today, blow-out tail ~3 dB quieter; blasts unchanged. Wavs sent. Hashes off SAME. PHONE: &hissmatch=1 - every hiss heard, all the same level (-4 dB: owner "let me try it in game").
- [x] ?aitrailers PASSED 12-13 (owner: "racing lorries with trailers seems fine, pass") -> made the default 0f737c69 (switch, gates and testlist entry removed). Hash check on the PC running.
- [ ] TRAILER WHEELS AS WHEELS (owner 12-13: "the trailer wheels should act as normal wheels and degrade surfaces faster as there are more wheels passing over it / grip and leave marks if sliding"; plan OK'd "sounds good"): each of the 6 trailer wheels reads its own ground for grip, feeds the same wear cells (snow pack/ice, grass, ruts, dirt), leaves tracks/skid marks; player, AI and physical traffic rigs; frame cost measured. MERGED (worker AC, worker/trailwheels b51c8772) ?trailwheels: world/wheels.ts one source for the 6 wheel spots (axlerows uses it), wear.ts sweepWheel shared, world/trailwear.ts, trailer.ts sixWheelForces (per-wheel mu, split-ground yaw moment), marks + spray for trailers (they had none). Proofs: split ice brake yaw 0 -> 1.77 deg/s (35.6 kNm); snow -5 C: one rig crossing packs snow (40 % packed, 21 % ice) where a car needs 4; grass: rig drive 1 = 67 % dirt (car 0). Dry tarmac: the trailer never slides in normal driving (brakes never lock, EBS), so skid marks need a real slide (forced in the game: streaks shown). Cost +3.3 us per trailer step (~0.04 ms a frame for 6 rigs); browser frame runs noisy. Traffic trailers: wear, marks only under the traffic rule, no spray. Hashes off SAME. PHONE: &trailwheels=1 - tracks behind the trailer on snow, grip with one side on grass/ice, spray.
- [ ] TURINI GRADE (owner 12-13: "can't get up with ice spike tyres ... go to like 50% or 40% so it is still steep and hard but not impossible, let me test"): MERGED (worker AA, worker/turinihills 90807434) ?turinigrade dial: scales the climb after the hairpin flattening (hairpins stay flat, legs meet closer). Max grade 73 -> 36.5 % (0.5) / 29.2 % (0.4); m over 20 %: 885 -> 245 / 135. Winter start, made it of 14: stock 4WD WRZ 0 -> 10 / 11 (fails only the steepest 710-880 stretch, plus 4120-4190 at 0.5), studded 7 -> 14 / 14, Delta 0 -> 5 / 9, Quattro 1 -> 10 / 12, RWD 0 / 0, FWD 0 -> 1 / 4; dry: all 4WD 14/14. AI field (5 WRZ, winter, 420 s): today leader 1890 m, rest ~510; 0.4 leader 4268 m, others 790-1340 still creeping; none finish in 420 s. Props and ground read one rise (no float/sink); propcheck with turiniprops + 0.4 OK; hashes off SAME. PHONE: &turinigrade=0.5 and 0.4.
- [x] Fiat 500 F: owner "no, you can estimate, probably medium to low" -> EST 300 licensed (3fae07c3, ?b12traffic; ~1 in 137,000).
- [x] Old worker folders: owner "yes, but check first" -> merged + clean worktrees removed (junction first); unmerged, dirty and ones with untracked tools KEPT (listed in the handover).

## 0a4. OWNER PHONE TEST 12-13 AFTERNOON

- [ ] PASSED (owner: "everything else on that link seems to pass"; "trailer wheels definitely pass", "hisses yep", "bent arms pass", "lorry rolling behaves correctly"): trailwheels, hissmatch, leakclick, loosesolid, rollwall, pinsnap, stubkink, feltgrip, b12traffic -> MADE THE DEFAULT a4cd3f32 (worker AG, worker/pass1213 da208bfa): switches, off paths (old wasReset jump test, single-ground trailer grip, HISS_TRIM, LIQUID.tyreLeak, gates) and testlist entries gone; head with no switches = 712b27d6 with all nine ON (worldhash SAME, simhash SAME on all 12 runs); served ee6dad37.
- [ ] NOT PASSED: turinigrade + turiniprops -> TURINI REWORK (owner): (a) less steep still (a 4WD on normal tyres made it; the AI still struggles); (b) split the long stage into stages; (c) keep the snow and its patchy variation; (d) the loopy close-together hairpin sections partway through: remove the tight overlapping loops - widen and exaggerate them so the turns stay but legs no longer sit close / overlap (track-cut penalties there are unfair, hard to see under snow) - do not change anything else; (e) props very close or slightly in the road in places: check. PLAN DONE (worker AJ, worker/turinirework 97e87814, scratch only; plan tools/scratch/turini/rework-plan.md, pictures sent): 7 close-leg clusters (2.8 km of 6); S1 1023-1409 a spiral that CROSSES ITSELF 5x (gap 0.1 m; 510 leg pairs under 9 m let a car skip a loop unpenalised), S3 2880-3477 with 2.4 m curls; S2/S4-S7 ladders 6-9 m apart. Reshape (same endpoints/headings, relaxed, real fitClimbRoad): crossings 6 -> 0, min gap 0.1 -> 17.9 m, length 5979 -> 6044, tightest R 2.4 -> 4.7 m; S1 becomes a zig-zag R-L-R-L (hairpin 3 flips L -> R: keeping the corkscrew would move the road around it too). The smoothing moves 1.35 km of road > 10 m (a tighter push possible). Grade: dial 0.3 (WRZ standing climbs the worst ramp 36.5 s; all 5 AI still moving at 420 s, leaders 5.1-5.4 km). Board 3854 across a hairpin stops AI dead on the new road: the prop fix must land with it (whole footprint vs every leg; crowds are 14 x 4 m boxes straddling legs). Split: 2 stages at 2997 m (2997 / 3047 m), or 3 at 1910 / 4235. Ids turini-1 / turini-2, names for the owner. ASKED: zig-zag OK, tighter push, dial 0.3, 2 or 3 stages, names, retire the old turini id (ANSWERED 12-13, see BUILT). BUILT (worker AN, branch worker/turinirework, switch ?turinirework, owner answers 12-13: zig-zag OK, tighter push, grade 0.35, 2 stages, names Col de Turnip 1: Moo-linet / 2: Hairpin Hullabaloo): tools/turinireshape.mjs (+ tools/lib/reshape.mjs) regenerates src/world/levels/venues/turini-rework.ts; the push is confined to the close sections +-10 m (eased over 30 m, Gaussian 30 m): road moved > 2 m outside the sections (+-60 m approach) 8 m, > 10 m 0 m (the plan's push: 4.0 km / 1.35 km over the whole road); crossings 6 -> 0, closest leg gap 18.6 m (at 4818, was 17.9 in the plan), length 6041 m, tightest radius 4.8 m; cut 2997 (stage 1 2997 m, stage 2 3044 m). Grade 0.35 baked (TURINI_GRADE in levels/turinirework.ts; ?turinigrade stays a test override). Props: levels/turinifoot.ts, whole footprint vs every leg, crowds shortened, else dropped: no solid on the road or within 1 m on either stage (propcheck OK for both). Hairpin ramp 710-880 m in winter: the 4WD WRZ on stock tyres is on the edge at 0.35 (standing times out at 169 of 170 m, rolling 40 km/h stops at 91 m; at 0.3 it makes it in 39 s / 35 s); studded and the Quattro make it. AI field (5 WRZ, winter, diff 1/2/3): no prop stops; 40-70 s waits on the 710-880 m ramp at diff 1/2. With the switch off worldhash and simhash are SAME as at the merge base. NOT PASSED: owner phone test.
- [ ] LOADING SCREENS (owner 12-13): with the return-to-menu job, check EVERY place that needs a loading screen (any slow switch); one loading screen, titled for what is loading. TIPS LINE on loading screens: owner wants it, list first (incl. feathering: tap accelerate / brake to be less harsh) - LIST SENT 12-13 (28 tips; owner: all of them on every loading screen; each tip gives ALL the ways, concise). Owner edits: 11 steering = settings change the stick feel (curve/expo, throw, size; touch only - keyboard left/right are all-or-nothing, the settings do not touch it); 19 cold tyres warm faster the harder you push and the hotter the track; 24 the joker only in the rallycross events that have one. A worker checks every tip against the game before it goes in. MERGED (worker AW, worker/loadtips 250ff904): ?loadall - the one slow switch with no screen was LEAVING A RACE FOR THE MENU (pause MAIN MENU / TRACK SELECT, the results' buttons: enterMenu builds the menu race's level): longest freeze 1.1-3.5 s on the laptop, 4.2-8 s at a phone-class x4 CPU, nothing on screen; now the same loading screen titled MENU (only when the level changes), the work split in 3 tasks (longest freeze 0.6-1.05 s laptop, 2.9-5.6 s x4) - it covers the wait, it does not shorten it. START/RESTART unchanged (already screened); garage->race and Test setup go through START; Story has no entry yet. ?loadtips: one random tip under the bar (never the same twice running), the menu's small face and text colour; 20 tips in src/menu/loadtips.ts, overlap check clean at both sizes, timing unchanged. LEFT OUT (wrong for the game today; worker's suggested wording, OWNER TO OK): 11 - there are no on-screen arrow buttons: "Steer by touching the left of the screen. Settings change how the steering stick feels and its size."; 16/17/18 - pits only on circuits with PIT STOPS on, and RESET does not reset wear: "RESET mends the car and a puncture; on circuits with PIT STOPS on, a pit stop gives new tyres or repairs."; 23 - cut penalties only in rallycross and rally stages, a big circuit cut puts you back: "In rallycross and rally stages, cutting a corner costs a time penalty. On a circuit a big cut puts you back on the track."; OWNER 12-14: use all three -> added to loadtips.ts (23 tips). 26/27/28 (rep) - no rep or Story yet: in when Story is built. NOTE 10 says "spiked tyres", the game's tyre is "Studded Snow". Hashes off SAME. PHONE: &loadall=1&loadtips=1 - leave a race to the menu: MENU loading screen instead of a freeze; a tip on every loading screen.
- [ ] OVERNIGHT EXTRAS (owner 12-13: if there is time and spare workers): a car batch or two (batch 13+, the class rules: thin classes first), more WRC stages (one famous stage per rally from the map data, as the others) and more Dakar stages (dakar-4.. on the same builder, no extra hazards). OWNER 12-13: WRC all 9 (Portugal Fafe, Germany Panzerplatte, Argentina El Condor, NZ Whaanga Coast, Corsica, Mexico El Chocolate, Japan, Croatia, Estonia; split long ones like Turini; names for the owner); Dakar 4-6 rocky canyon / dune sea / dried salt-lake plain, each its own time of day. PLUS (owner 12-13) a TRACK QUEUE that keeps chugging between major tasks: the major tracks we have missed (UK, Europe, F1, US); foreman list proposed 12-13 (F1: Albert Park, Interlagos, Red Bull Ring, Zandvoort, Imola, Montreal, Singapore night, Baku; UK/IE: Lydden Hill circuit + RX, Mondello Park, Isle of Man Mountain Course in stages; Europe: Hockenheim, Nurburgring GP, Mugello, Portimao; US: Laguna Seca, Road America, Watkins Glen, Indianapolis oval + road course); OWNER 12-13: F1 all but Baku (dropped); Lydden Hill we have (Slidden Hill); Mondello Park (not built) + Isle of Man (stages) yes; Hockenheim, Mugello, Portimao yes (none built); the Nordschleife is built (the GP loop is not: suggested as a second layout); US: skip. Every new track: the standard steps (natural line, props pass, barrier check, full size). DEMOLITION DERBY (owner 12-13): UK style - everyone drives round in a circle (laps), reversing allowed; points for the damage you cause to others; put a car out and it is out; no resets or limited resets; a car is OUT when it cannot move ~10 s, its engine dies, or it loses two wheels; AI picks targets and rams, mostly backwards (foreman idea, not objected to). THREE event types (owner 12-13): LAST CAR STANDING, MOST POINTS, and a MIX OF LAPS AND POINTS. ALSO (owner, the normal game): a car too damaged should have its engine die - today a seize comes only through engine heat (radiator/oil loss, physics/engineheat.ts); owner 12-13: the engine dies (stalls, cannot be restarted) when its fluids are lost / it runs too hot and seizes (as now), OR on SEVERE damage only - hit too hard, the car too broken for the rest to work (drivetrain bent); plan the severe-damage rule (threshold from the existing damage model, which hits count, what the player sees) with the owner before building. DAKAR 4-6 DONE (worker BA, worker/dakar456, ?dakar456, MERGED by the foreman 12-14): Pairs-Dakkar 4: Canyon Clatter (rocky canyon, 8 h), 5: Dune Sea Slog (dune sea, 18.3 h), 6: Salt Flat Scoot (salt lake, 12.5 h) - NAMES PROPOSED 12-14, owner to pick; worldhash / simhash off SAME; numbers in NOTES. SALT LAKE RESETS (BA b0d4768e, merged): AI arrive at bends at 40-60 m/s, run wide and hit rocks/pits/cactus/stones placed close to the route; fix in the stage data: DakarTheme.routeClearM (CLASSIC 9 m as before, SALT_LAKE 60 m) - resets 24 -> 10 over 2 seeds x 6 AI (stages 1-5: 0-2 per car). Frame time at the densest spot (shared, loaded laptop): dakar-4/6 no heavier than dakar-1. ROOT (shared AI, NOT changed): ai/line.ts plans dirt bend speed from mu 0.56 x peakK 2.10 = 1.18 g, uncapped, and a placed car can start at lineRun's 64 m/s - see AI OFF THE ROAD entry. TOOLS: framecheck.mjs hangs when window.__game is late (an exception inside its async promise executor); thumbs.mjs drops switch-gated levels (turini-1/2, fafe, panzer) from the index on every run - both QUEUED. The dune sea reads brown, not golden (sand drawn as grain over the base, all Dakar stages): OWNER 12-14 "leave Dakar how it is" - no change; names kept as proposed. PHONE: &dakar456=1.
- [ ] WRC FAFE + PANZERPLATTE (owner 12-13 WRC list, first two) - MERGED (worker BD, worker/wrc2 7fa79686), behind ?fafe and ?panzer, NAMES PROPOSED: "Fafe Flyover" (OSM way 267322686, gravel, 4.4 km real / 2.19 km game, 241 m climb, pine/eucalyptus, crowds, one authored 2 m jump crest at m 370 - the 25 m DEM cannot show the real jump; grade max 23.2 % after flattening, 86 m over 20 %: kept, no snow in Portugal) and "Panzer Pancake" (Baumholder range Ringstrasse, concrete, 5.1 km real / 2.6 km game, max 11.7 %, hinkelstein rows as solid rock props 1.6 m off the edge). Sections ASSUMED (OSM names no stage). Demo driver: Fafe 174 s, Panzer 112 s, 0 hits. Frame: Fafe = Acropolis; Panzer p95 higher (ground tiles 12.7 vs 8.2 ms, not traced). Also thumbnails for turini-1/2 (thumbcheck now passes). Standard steps clean. Hashes off SAME. PHONE: &fafe=1&panzer=1. OWNER QUESTIONS: names only. OWNER 12-14: he cannot check real-world details online ("don't trust it, ignore it", e.g. the hinkelstein stones) - the foreman decides those: sections as traced, jump at m 370, stones 1.6 m off the edge, kept.
- [ ] WRC EL CONDOR + WHAANGA COAST (owner WRC list) - MERGED (worker BK, worker/wrc3 f7edc677; tool fixes a7a44cd7: framecheck waits for the game, thumbs.mjs keeps switch-gated ids), behind ?condor and ?whaanga, NAMES PROPOSED "El Condor-Blimey" / "Whaanga Wipeout". Condor: Ruta Provincial 14 (Altas Cumbres), 5.2 km real / 2.6 game, uphill, gravel, max 18.8 % (the plateau top was 33.5 % after flattening: not used), no jump (SRTM shows no crest). Whaanga: Whaanga Road, 5.0 / 2.5 km, max 17 %, the sea drawn from the OSM coast but 100+ m from the road (the road never runs by the open sea) - foreman: accepted. Both climate warm (no snow). Demo 221 / 194 s; pro AI 27 / 23 s off. Condor rocks (BK 394bf4b7, merged): boulder rows/clusters every 10 m 3-12 m off the edge, outcrops every 55 m; none within 13 m of the edge near bends (a denser try gave rock hits at hairpin exits); rocks 258 -> 601; demo 223 s, no rock hits; frame time noise. PHONE: &condor=1&whaanga=1.
- [ ] WRC CORSICA + MEXICO - MERGED (worker BO, worker/wrc4 3eecc463) behind ?corsica / ?mexico, NAMES PROPOSED "Corsican Corkscrew" / "Guanajuato Guacamole". Corsica: the D 56 north-east of Ajaccio, 5.0 km real / 2.5 game, tarmac 6.5 m (widened from 5.5: pro AI off-road 58 -> 30 s, demo hits 3 -> 1), edge lines as Turini, maquis, walls, max 13.4 %. Mexico: gravel track north-west of Guanajuato, 5.0 / 2.5 km, 2450-2660 m, cactus (snaps, can puncture), red boulders, max 15.2 %. Sections ASSUMED (steeper candidates rejected). Climate warm. Hashes off SAME. PHONE: &corsica=1&mexico=1.
- [ ] WRC JAPAN + CROATIA - MERGED (worker BS, worker/wrc5 5ee46317) behind ?japan / ?croatia, NAMES PROPOSED "Cedar Sayonara" / "Croatian Crumble". Japan: Aichi road 490 east of Toyota, 5.0 / 2.5 km, tarmac 6.5 m, conifer plantation from 5 m, armco on bends (wrcstage spec rails), max 6.5 %; pro AI 14 m wide at an S-bend (shared AI); frame 80 ms vs Corsica 49 -> thinning tried (BS a81c99d7: trees 1469 -> 1042): NO gain shown; in a quiet round Japan BEFORE was level with Corsica (61.5 vs 60.6 ms) - the 80/49 was noise. DROPPED (measurably-better rule); branch worker/japantrees kept, not merged. Croatia: county road 2215, Krapina-Zagorje, 5.0 / 2.5 km, villages + church, vineyards, hay bales, 5 short broken-tarmac patches; no added crests (they made the demo crash: measurably worse). Sections ASSUMED. Hashes off SAME. PHONE: &japan=1&croatia=1.
- [ ] WRC ESTONIA (the 9th and last) - MERGED (worker BV cf10673f) behind ?estonia, name "Estonian Lift-Off" (approved by rule): Veski - Prangli gravel east of Elva, 5.3 / 2.65 km, 6.5 m, five authored jumps 1.2-3.4 m (Jump gained optional straightR/apartM, Estonia only), pine/birch forest close, fields with bales; pro AI 18 m wide on the 50-80 m bends (-> AI tuning); frame ~1.3x Corsica (more ground tiles on the faster lap; noisy). Not in the 12-14 pass (built after it). PHONE: &estonia=1.
- [ ] AI OFF THE ROAD AT PRO PACE ON STAGES (finding, worker BD 12-14): on Panzerplatte the pro AI (aidrivecheck "real") is off the road 34.8 of 73 s; same pattern elsewhere (Spikes Peak 105.7 of 243.7 s, Acropolis 62 s, Sardinia 48 s, Sweaty Lamb 21 s, Shelsley 17.7 of 29 s). Dump: after a long fast straight the car brakes 0.6-0.9, the rear slides (slip 0.2-0.35 rad, "over"), and driverPedals.ts sets brake = 0 while over/drifting - it coasts 118 km/h into a 90 km/h bend and runs 22-28 m wide. Not grip (mu read right), not slope (flat: 32.7 s). Diff 2: 8 s off; mobile 0.4 s. NEXT (worker, shared AI, switch, 12+ seeds on every stage type): keep braking during an over-slide on a hard surface / brake earlier after a long straight; measurably better or drop. BUILT (worker BG 62dc8fa8) ?overbrake: the pedal release is a SYMPTOM (keeping the brake: same or worse, dropped); the CAUSE is the plan treating full steady-turn grip as the friction circle - the front saturates braking into a fast bend. Fix: the plan's friction-circle share falls 0.8 -> 0.6 between 22 and 32 m/s (one ramp, the ?dirtbank system). Panzer 12 seeds off-road s d2 12.2->1.9, d3 27.8->8.2, d4 33.9->16.6, stage 4-6 s faster; RX +0.5-1.9 % race time, circuits +1-2.4 %, contact/incidents mixed at noise. Foreman first said stages only; OWNER 12-14: ONE AI SYSTEM, no per-track change (NOTES) -> applied everywhere by speed: MERGED (2d5c23d4). Prescot hill climb 6 seeds off-road d1 6.1->0.3, d4 42.7->23.6. PHONE: &overbrake=1. GRAVEL (worker BG d360b4c7) ?gravelai MERGED: the same family - the plan used the braking-left-in-a-bend rule (brakeReach) only on grip >= 0.7, so on gravel it braked full while the bend took 0.4-0.5 g; now at every grip (physics only). 12 seeds (both with ?overbrake) off-road s d1-d4: Acropolis 14.8/30.2/53.3/65.5 -> 7.5/11.2/21.4/31.9 (and faster), Sardinia 19.5/28.3/45.9/67.8 -> 7.6/13.5/33.3/44.8, Sweaty Lamb and a forest stage about halved (2-4 s slower); RX +0.3-1.6 %; circuits identical. LEFT (also seen on the Dakar salt lake: dirt bend speed planned at 1.18 g, uncapped): at pro pace the plan's corner speed itself sits at the tyre limit on gravel (a corner-factor retune would help: not done, owner's call if wanted). PHONE: &overbrake=1&gravelai=1 - a gravel stage at a hard difficulty.
- [ ] FIRST-TIME INTROS (owner 12-13, NOTES): every new event type's first-time intro is thorough; Story missions say what/why. (The card restyle PASSED 12-14: TODO-DONE.)
- [ ] MORE HILL CLIMBS (owner 12-13): more hill-climb tracks - overnight / gap work, or while we work through Story (with the track queue).
- [ ] DRIVING LICENCE ACCOLADE (owner 12-13): once granted, the licence is kept in ACCOLADES as a pixel-art driving licence (our style). With the Test Centre / Story build.
- [ ] TEST CENTRE PLAN (worker BL, docs/specs/test-centre.md, merged ddc524fc; pictures on the morning page). OWNER 12-14: layout A (ring + cross, 3 roundabouts, skid pan, 3 car parks, crossing, 8 % hill start, coned course, office; 3 AI learner loops; mission 5 route ~1.8 km) BUT BIGGER (more roads and areas); DRESSED like a real UK test centre (kerbs, bollards, white lines, signs, office/cafe, fences); mission 5 faults on an END SHEET only; after the licence your car loses its L plates everywhere, Test Centre AI learners keep theirs; plain "EXAMINER"; Settings/Accolades/Credits stay open while other menus are greyed. OWNER 12-14 (gating refined): TEST MODE is greyed in the main menu until the player has TRIED the test in Story (started the Test Centre missions) OR backed out of Story; from then until the licence, Test mode is open but holds ONLY the Test Centre level; after the licence, everything. Build order (each its own switch): level data ?tcmap -> look/dress -> L plates by rule ?tclicence -> parking forward/reverse/parallel/leave ?tcpark -> loop traffic + roundabout give-way ?tctraffic -> missions 1-5 ?tcmissions -> licence save + gating + accolade. STEPS 1+2 BUILT 12-14 (worker BN, worker/tcmap, ?tcmap, branch not merged): the bigger layout A as level data, dressed, 354 bays as Level.bays; see docs/specs/test-centre.md section 8. STEP 4a BUILT 12-14 (worker BQ, worker/tcpark, ?tcpark, branch not merged): the AI parks in FORWARD bays and backs out and rejoins the ring (ai/driverPark.ts + parkRoute/Plan/Follow/Pick.ts); measured in node: 83 of 90 parks square, but the pull-out clips a parked car 17 times and cars going in and out meet head-on; see docs/specs/test-centre.md section 9. NEXT: owner looks at it, then step 3 (L plates by rule ?tclicence) / the parking steps. BUILT SO FAR: steps 1-2 ?tcmap (worker BN fb854123: 600 x 450 m, ring 1401 m subtrack, 8 roundabouts, office/cafe/forecourt, car parks A forward / B reverse / supermarket, Park Street + Elm Road parallel, Oak Close, zebra, hill start (a table bump, 8 % at the box), wet skid pan, coned course, dual carriageway + slips, houses, 52 street lights, signs, fences, road paint; 354 bays as data, world/bays.ts). OWNER 12-14 PHONE: "ugly line painting / roads", "cars in the car park aren't real", "no traffic seen" -> FIX merged (BN 3d3d2c87): real parked roster cars (97; loose banger-kind objects carrying carId), smooth roundabouts, clean islands, aisles 7.3 m, entrances mid-aisle, T-ended bays; traffic = step 8, after the parking. OWNER 12-14 PHONE AGAIN: "crashing into cars in the car park is broken - they don't collide properly and seem weighted differently than the normal cars they look like": cause - they are LOOSE objects (the loose-object contact disc and impulse), not car bodies. FIXED + MERGED (BN fd3fa103): parked cars are real traffic car bodies (ai/trafficParked.ts; game.traffic.parked {car, bay, live, asleep}; join the contact within 40 m, sleep when still; a hatch into a parked hatch/van matches a plain handbraked car within ~1 % on damage); chevrons across each entry, arrows left (clockwise); UK markings: double give-way dashes at every roundabout entry, centre dashes + hazard dashes before roundabouts, stop/give-way at T-junctions, mini roundabout white disc, the ring's edge lines off; the lorry "hang" was the screenshot tool's teleport dragging the trailer, not the game. WAS: parked cars become real stationary CAR bodies in contact.ts carContact (OBB, the spec's mass, damage), asleep until touched; same look; bays[i].carId kept. ALSO SEEN (BP): selecting the lorry (scanyah-r450) in the Test Centre hangs the screenshot tool, with the switches off too - check for a real hang. Frame cost of the parked cars: to measure on a quiet laptop. OWNER 12-14 PHONE (3): "roundabout chevron signs 90 deg out" and "still improper road markings" -> with the parked-car fix: chevron boards on every roundabout island face the traffic entering (arrows pointing the way round, clockwise for UK... check the ring's driving side) and a road-marking pass to UK standard (roundabout give-way double dashes at each entry, single centre dashes on two-way roads, mini-roundabout white disc, no stray or overlapping marks, edge lines where a real road has them), pictures of every roundabout and junction at 390x844 before/after.
- [ ] AI PARKING - L-PLATE DESIGN PASSED 12-14 (owner: "L-plate design for learner drivers is pass": plates front/rear 5 px face + 1 px rim, roof sign on school cars; render/lplates.ts). It stays behind ?lplates/?lroof (Pickanto only) until the Test Centre build wires it to the agreed rule (every car in test mode until the licence; roof sign on school cars) - made default then, not as "every Pickanto". (owner 12-13: overnight if the queue runs dry, start it and let the owner see where it got to; plan first): a practice car park level; AI cars come up a road and park; now and then a parked car leaves the car park and drives off. OWNER 12-13: (1) it IS the driving licence venue, used for Story too: a driving centre / learn-to-drive centre, a MUCH LARGER level with the player placed on one part of it; learner cars get an L plate - DECIDED: small L plates on the front and rear edges + a roof sign on school cars; show the owner ONE car first; L plates on EVERY car in test mode until the player has the driving licence; test mode locked until the licence (as agreed 11-22); other menus greyed out so a new player does the first part of Story (learning to drive) first; (2) the AI parks every normal way: forwards and reverse into bays, and parallel; (3) the look: a driving-test learning area (practice road layout, bays, cones), not a real road or a real car park; the map is called TEST CENTRE (its loading screen title too). OWNER 12-13: an ELABORATE map - a skid pan, lots of different parking areas (bays forwards/reverse, parallel), lots of different roads, roundabouts and other features; LOW-VOLUME TRAFFIC of other test cars (L plates) driving round. Missions (agreed shape): 1 pull away and stop (step-by-step walkthrough), 2 a lap without touching anything (walkthrough), 3 parking (bay, reverse bay, pull out), 4 a CONED COURSE, 5 an actual TEST (a bit of everything, examined) -> the licence; FAIL 5 = resit only 5, never the whole lot (missions 1-4 stay passed). Each opens with what and why (Story). LOOK-FIRST BUILT (worker BB, switch ?lplates, ?lroof): ONE car, the Kiya Pickanto (&pickanto=1): L plates 5 px face + rim (0.29 m face, 0.40 m with rim) front and rear, roof sign 11 x 5 px face with &lroof=1 (render/lplates.ts); owner to judge size and the L before it goes on other cars.
- [ ] RETURN TO MENU SLOW (owner: "coming out of a race back to track select can be quite slow sometimes ... needs a loading screen so the player can tell something is happening"): measure, then the existing loading screen / indicator on that path.
- [ ] ARMS STILL STICK OUT (owner 12-13 with 2 phone pictures, session yss897 highway: a rolled black car with two pairs of grey arms sticking out past its side, its wheel lying nearby; "still seeing wishbones or arms sticking out and bent on certain cars" ... "maybe all"). Owner's standing wish (12-06/12-12): what snaps off is thrown, down to the frame; what stays deforms. Plan: a torn wheel's leftover arms never reach past the drawn body edge (bent in and back by the hit until tucked under the body outline, upright and rolled); bigger hits throw them as now. Measure every car's stub reach past its body first (all of the roster), before/after pictures. Behind ?stubtuck. MERGED 25fca406. NOT PASSED 12-13 (owner phone picture: a pink-cab lorry on the highway, its left wheels torn off, dark ">" arm stubs still sticking out past the left side at both axles): the tuck does not reach lorries / heavy rigs. QUEUED: find why (lorry draw path, body sprite, wellArms look), owner 12-13 later: "it seems to happen on trailers too" (a trailer's torn wheel leaves its stubs out); fix under the same switch, check every vehicle type (cars, vans, buses, tractor units, trailers). MERGED (worker AP, worker/stubrigs 71707b3c): CAUSE = a CRUSHED side (crushS ~0.8): the dented outline sits inboard of the subframe and the tuck only moved the arm tip, clamped at the chassis end, so the 40-degree bent frame rail + strut top (the ">" and its dot) stayed outside, at every trailer axle row and the cab front-left. Fix: tuckedInnerY / tuckedRailRow (armtuck.ts), strut clamped (carcorners.ts drawExposedStrut); a trailer's nose corners (no wheel) never set wheelOff (world/wheels.ts hasNoWheel; damage.ts hardHitCorners, openwheel.ts rollRipWheels) - it had added +400 to the bill and metal-corner sparks at the pin. Pictures: Volvoh+box off shows the owner's ">" at cab + 3 axles, on none. Cars unchanged (189 cars 0 px). Hashes off SAME. Not done: the rolled underside has no crush clamp (look there if a rolled lorry still shows a stub). PHONE: &stubtuck=1.
- [ ] RESULTS TABLE: PENALTIES (owner 12-13 phone picture, a 20-car rally stage, scratchpad owner-results-1213.png: "penalties are written but not applied to the grid ... show the applied penalty and their time as it was, but their position relative of both"). MEASURED in code: the order and GAP already use total = time + penalty (raceflow.ts endRace), but the TIME column shows the TOTAL (menu/race.ts 314/357 fmt(racer.total)), so a +5 s looks unapplied. Fix (switch): TIME = the time as driven, PEN = +s, order and GAP by the total (so the place reads from both). ALSO in that picture: P1-P3 all 4:03.80 +0.00 (three identical stage times - identical outcomes = a bug, find the cause), a header reading STARTS, and the REPAIR column cut off at 390 wide. MERGED (worker AT, worker/results 4e562861) ?resultspen: columns POS, CAR, TIME (as driven, ~ kept), PEN, TOTAL (time + pen; landscape only - at 390 portrait it does not fit beside REPAIR, so it is dropped there), GAP (from the total), BEST (only when someone has a lap time), REPAIR; the note reads "PLACE AND GAP = TIME + PEN". Narrow table 13 px, 4 px gaps: 390 px pane 362/362 (was 424/362, PEN + REPAIR clipped), 844 fits; laps table with BEST fits both. IDENTICAL TIMES cause: ai/traits.ts caps pace at 1, so at the hardest difficulty equal cars (6 of 20 rally-4x4 on Col de Fromage) get one lineRun prediction and every "home before your green" car = pred x 1.12 -> identical; fix: the prediction takes the driver's own +-3 % (game/grid.ts driverSpread, from the traits seed; who is home is decided before the spread) -> no ties. STARTS = the wrapped tail of "STAGE · STAGGERED STARTS" on a scrolled pane; now "STAGE · STAGGERED". Hashes off SAME. SEEN, not changed: an estimated car at under 25 % of the stage uses the prediction and can top the table; home cars use x1.12 while driven cars end 0.97-1.08. PHONE: &resultspen=1 - a rally stage with a cut: TIME as driven, PEN, place from both; nothing cut off; no identical times.
- [ ] GREYED-OUT BUTTON TONE (owner 12-13: a negative tone when a greyed-out menu button is pressed - like the fail sound but brief, like the back press): two candidates sent (scratchpad denied/: A = the back press pitched down twice, a short dun-dun down, 0.20 s; B = the fail sound's opening cut to 0.22 s), both at the back press's level. OWNER 12-13: B. QUEUED (worker): assets/sound/sfx/menu-denied.wav from scratchpad denied/denied-B.wav (0.22 s, at the back press's RMS), a menu-denied entry in the MENU family (audiosfx.ts). NOTE: an HTML disabled button fires no click, so with the switch addButton keeps the look (same CSS as :disabled) via a class + aria-disabled and plays menu-denied on a press; also garage.ts:124 sets disabled directly; find every greyed thing (locked track cards, Story gating later, canvas menus). Behind a switch. MERGED (worker AS, worker/denied e294f71f) ?menudenied: menu/widgets.ts lockButton - with the switch a greyed button is not HTML-disabled but class is-locked + aria-disabled (same look: opacity .38, no press face, no blink) and a press plays menu-denied and does nothing else; covers STORY (LOCKED), BUY CARS (SOON), BUY (STORY) on livery and tyre screens, PAINT / RIMS level lock, pause HUD rows OFF IN REAL, upgrades COMING pips (all via addButton/lockButton; no canvas-drawn or other greyed controls found). The wav got the bake's own 40 ms end fade (verify soundclicks failed on a cut tail at -35 dB), still 0.22 s; the source is in tools/sounds/rec/sfx (untracked) so a re-bake keeps it. Press test: off silent, on asks menu-denied once, no blink, menu stays; 0 page errors. Hashes off SAME. PHONE: &menudenied=1 - press STORY, a BUY, a locked PAINT: a short low no-tone, nothing else.
- [ ] CAR BATCH 15 - MERGED (worker BU 34f6caf2), 8 race rows on roster road cars, each behind its switch, NAMES PROPOSED: ?gtrgt3 Nissun GT-Arr GT3, ?huragt3 Lamburghini Hurrikan GT3 Evo, ?vantgt3 Aston Martyr Vantage GT3 (GT3 2 -> 5), ?astrabtcc Vaxhaul Ashtray BTCC, ?i30btcc Hiyundai i30 N BTCC (BTCC 2 -> 4), ?rs200gb Fjord Arr-Ess 200 Evo, ?cinqmaxi Renolt Cinq Maxi Turbo (Group B 3 -> 5), ?corsas1600 Vaxhaul Coarsa S1600 (Super 1600 3 -> 4). Figures EST (from memory). GAP: GT3/BTCC builds lap 3-11 % slower than the purpose-built racers - race levels did not reach race grip/aero (batch13-plan gaps G1/G2), true of every race row. OWNER 12-14: YES - race-level upgrades add race tyres (grip) and downforce, balanced PER CAR and REALISTIC where possible (owner 12-14): each race row its own tyre grip and downforce from the real car's class and spec (a GT3 has GT3 aero, a BTCC car BTCC aero, a Group B car little), not one number for all; the class ends up close on pace as real series are: QUEUED (worker, ?racegrip; measure every race class: build vs purpose-built lap times; road cars at road levels unchanged). Rally4 has no candidate under the rules. Hashes off SAME. PHONE: &gtrgt3=1&huragt3=1&vantgt3=1&astrabtcc=1&i30btcc=1&rs200gb=1&cinqmaxi=1&corsas1600=1.
- [ ] MISSING SOUNDS (owner 12-13: "anything else? missing sounds? I should have them"): a worker walks EVERY game event against the sounds (a coverage table: event -> sound or none, CLAUDE.md sim rule 12) and makes candidates to send (premixed, at the right level). Foreman's first list of gaps found by a scan: a TIME PENALTY given (track cut, joker missed - nothing plays; the denied tone B could serve); LAP complete / last lap / best lap (no lap cue); the ENGINE DYING (seize now, severe damage soon: cough, splutter, dies; a starter that will not catch); LORRY AIR-BRAKE hiss at a stop; REVERSE BEEPER on lorries and buses; Test Centre mission pass / fail stings. Each with its visual twin where the game shows it. OWNER 12-13: PENALTY = the denied tone B; LAP: no sound (leave out); ENGINE DYING: no starter - it just stops: a backfire pop or two (the existing pops), grey then black smoke, the engine sound gone; LORRY AIR BRAKES: maybe, try one of the puncture hisses; REVERSE BEEPER on lorries/buses: SYNTH it, a few candidates; the worker's search: obvious gaps only, do not spend long (most things have sounds). EVERY new sound goes to the owner on the _listen page, ONE BUTTON PER SOUND (never a sequence file), for approval before it goes in. CANDIDATES (worker AV, _listen/missing-sounds, tools/scratch/sounds). OWNER 12-14 PICKS: ENGINE DEATH = engine-death-3 (a pop, the engine winds down and cuts in ~0.4-0.5 s) - goes in with the engine-death mechanic; REVERSE BEEP = reverse-beep-1 (1000 Hz, square edge) on lorries and buses reversing - to wire (switch); AIR BRAKE: "maybe 3 but not slowed, or maybe no air brakes at all ... the broadband shh perhaps, played once" -> two new buttons made: airbrake-4 (the blow-out at normal speed) and airbrake-5 (the shh once); OWNER 12-14: AIR BRAKE = airbrake-5, played once. MERGED (worker BH 548dedac) ?lorrysounds: air brake once (under 1 m/s after over 5 m/s), reverse beep looped (along-speed under -0.5 m/s; the file got a 0.5 s closing gap, 2 s loop), carclass Truck/Bus incl. rig cabs, yours + AI + traffic by distance, nearest 3 beepers; ENGINE.md LORRY SOUNDS; awaits the owner's phone test (&lorrysounds=1).
- [ ] CHEVRON HIT SOMETIMES SILENT (owner 12-13, on the airework/turinirework link: "I hit one of the chevron signs and I'm sure the sound didn't play; mostly fine"): find when a chevron (pole layer, now +3.5 dB by default) plays nothing - the per-object cooldown, the voice cap, a solid vs loose chevron, the closing-speed floor, a knocked-down chevron hit again. MERGED (worker AU, worker/chevron 2b8b86d2) ?chevronsound. Measured in the real game (thruston, hatch into 1/3/5 boards at 10/30/60/100 km/h, head-on and glancing): every board touched at 30+ km/h was heard; SILENT: (1) closing under the 1.5 m/s layer floor - every glancing hit at 10 km/h; (2) a FLATTENED board (flat after 2 hits) driven over plays nothing - likely the owner's case (AI or an earlier lap flattened it); (3) the voice cap: a board's layer was dropped when 4 car-crash voices were live (4 wall hits just before: 0 of 2 heard); (4) the 0.3 s cooldown was stamped before the floor check (a graze then a real hit lost the real one). Fix: pole hit from 1.0 m/s (the tyre thud floor) plays the layer's quietest; cooldown only for a hit that sounds; a loose object's layer takes the oldest voice like a car crash; a car over a flattened chevron plays the light part-over tap (PART_KINDS chevron, gain 0.12). No gains changed. On: glance 10 km/h 1/1, 3/3, 3/4, 5/5; flattened 1-7 taps instead of 0; under crashes 2/2. ALSO the PHONE REPORT (?report=1) now carries a "sound" line (src/reportsound.ts): every crash/layer/part/liquid/leak sound asked for: ms, what, size, heard, why not (floor, cooldown, cap, budget, far, bank, suspended, muted, quiet, repeat ...), 40 rows per post, oldest dropped and counted. Hashes off SAME. PHONE: &chevronsound=1&report=1 - brush boards slowly, drive over a flattened one.
- [ ] DRAW ORDER: SPARKS AND HEADLIGHTS (owner 12-13, 2 phone pictures): (1) sparks glow THROUGH a car body - an orange-roofed car with sparks under it, the roof brightened in patches; sparks outside the body (beside it) are fine, sparks from under the car may pass underneath, but they must not light up the body from below (top-down they are hidden by it). (2) headlight beams draw over a petrol station canopy roof (night, Highway): the beams should be under roofs.  MERGED (worker AQ, worker/draworder f4694009) ?draworder: causes - the night light map is a dark layer over the cars; openSparks rubbed a hole along every spark streak (destination-out), over car bodies too; beams were rubbed out and only tree canopies/tunnel slats got the dark back. Fix (render/lightroofs.ts, light.ts): the spark light clipped off the cars' footprints; the dark put back over every roof in the decks' order (canopy, shop, services, shack, pit garages, grandstands, hangar, towers, official box, marshal hut, block buildings, rock arch span) before the lamps, so a lamp above can still light a roof. Pictures checked (canopy, hangar, tower, arch, sparks under/beside). Garage-row beam not demonstrated (a floodlight pool covered it). Frame time same within noise (busy PC). Hashes off SAME. Every spark over a body is hidden (no spark height in the data). PHONE: &draworder=1.

## 0a3. PRE-STORY SHAKE-DOWN (owner 12-13; decisions in NOTES.md)

- [ ] AI DRIVING (worker AD, worker/aisteer 538453a4, tools only, NOTHING SHIPPED): jitter CAUSE = ai/driverSteps.ts steerAim ~70-76: the aim's heading lead uses the look-ahead (2 + 0.15 v) as feed-forward, over-aiming 2-3x the wheelbase/R at speed, gain 1 in steerLaw -> heading ringing (yaw 0.04-0.49 vs 0.21-0.28 wanted, ~1.4 s). The plan radius is NOT 10 % high (planR/R20 median 1.00; U's "12-15 % tighter" was the yaw overshoot read as v/yaw). Fix tried (lead share 0.5, scaled variants): lone car smoother and faster, but FIELD runs worse (aifieldsuite stable ref: off-road 141/148 -> 442, mostly Naffcar; AREF=12 neutral to slightly worse, AREF=1000 faster but more off-road) - the speed plan seems tuned around the jitter; smoother steering needs a matching plan retune. DROPPED by the rule. Pembreezy tarmac / RX off-road and first-corner pile-ups NOT explained by jitter. Naffcar planR/fit 1.4 (4.2 m spacing) odd. OWNER 12-13: go for the bigger job (option 2, plan first) BUT "we don't want to remove all contact - some crashes or going off track is ok and realistic": keep the skill / mistake system's errors and racing contact; remove only the unforced ones (jitter, plan mismatch). PLAN APPROVED 12-13 ("yes"): (1) steering lead fix, (2) corner speeds retuned by skill/aggression so good drivers carry more and weaker/aggressive ones still overcook, mistake system kept, (3) find the Pembreezy (tarmac + RX) off-track cause and the first-corner pile-up cause (contact kept, fewer big pile-ups), (4) every track type measured, numbers reported not zeroed, one switch. QUEUED (next free worker).
- [ ] ARMS MERGED 25fca406 (worker AI, worker/stubtuck b7f81aea) ?stubtuck: roster measure (closed cars): upright 10/189 stuck out (short tails: Saxo VTR 0.87 m, Ibiza, Saxo kit, Mini...), underside 65/180 -> 0 / 0 on (render/armtuck.ts one outline source); the rolled SIDE view draws no arms - the owner's picture was THROWN wishbones landing at the hub lined up with the car at a standstill (0.6-1.3 m past the edge, angle within 0.6 rad) -> throwKick: outward 3 x (1 + 2 x hit) m/s, 2x spin: they rest 1.8-2.6 m clear, turned. Hashes off SAME. PHONE: &stubtuck=1 - tear a wheel off a hatch (Saxo / Ibiza / Mini), upright and rolled.
- [ ] HILLS: Acropolis + Spikes Peak grades (they use flattenHairpinRise), climb tests, can their weather bring snow/ice, their Story season (worker, measure only). MEASURED (worker/hillcheck data, 12-13; read by the foreman 12-14): SPIKES PEAK 5153 m, 13 hairpin apexes, 1726 m held flat -> grade max 15.1 % raw -> 27.6 % in game (med 3.5, p90 20.9; 675 m over 20 %, 145 m over 25 %; the real road is ~7 % mean, ~10 % max). Climbs (6 steepest stretches, standing | rolling 40 km/h, of 12): DRY 4WD WRZ / studded / Delta / FWD Maxxi / E36 Peak 12, RWD Escourt 10; WET all 12 but Escourt 4; SNOW cover 0.25: all 12 but Escourt 7; cover 0.5: WRZ 12, studded 12, Delta 10, E36 9, FWD 8, Escourt 1. Weather: winter 68 % of starts snowy but only ~9 % of the road snow (mu 0.87), spring 23 %, autumn 20 %, summer 0. ACROPOLIS 2309 m, 3 apexes, max 21.3 % raw -> 20.9 % (flattening barely changes it; 15 m over 20 %); every car 12/12 dry and wet; never snow (Greek summer rally: right). OWNER 12-14: LEAVE IT, on the condition it is never as steep as Turini AND snowy at the same time (Turini failed at 73 % max on ~94 % snow). Holds: Spikes Peak 27.6 % max, but winter lays snow on only 2-11 % of its road (mean ~9 %); at 25 % cover every 4WD/FWD made all 12 climbs. Was: FOREMAN'S RECOMMENDATION: Acropolis leave alone; Spikes Peak gets the Turini treatment - the same grade dial (?turinigrade's code, per level) at about 0.55 so its max comes back near the raw road's 15 %, the RWD car then climbing in the wet; its light winter snow stays.
- [x] BUGS (worker AF, worker/bugsweep 0e1c7a2b, merged tools only; NO src change): (A) RX two jokers: no game path sets 2 jokers (a human driving the lane twice only; AI takes 1); the lap-3 stick was racecheck's own teleport breaking a wheel (fixed in the tool: repair after each jump; a 2-joker race ends with +30 s on the fake clock); racecheck stays KNOWN until it runs on a real screen (hangs headless). (B) ?finishest built and measured, NOT better (stage order still wrong, circuit identical) -> dropped. FACT: a joker really costs ~1-3 s (extra length 0-86 m; slidden-hill's is 44 m shorter), the flat 5 s default is ~4 s high: a data-only estCost 1.5 OFFERED; OWNER: "no, it should take 5 or so surely, or is that just how long it takes an AI to take the joker? jokers are different lengths on different tracks" -> explained (estimate only, not a penalty); asked about per-track values. OWNER 12-13: per-track joker cost. MERGED (worker AR, worker/jokercost c9c399ab) ?jokercost: joker lap minus the same car's normal laps (laps 2+), rally-4x4, 6-lap races, diff 1/2/3 x 16 seeds, lone car (6-car field as cross-check): slidden-hill 1.4 s, knobhill 2.3, L.A. Lively 2.8, Holjes 4.1, Pembreezy RX 4.0, Nitrous Nook 8.5 (diff 1+2 only: the AI WEDGES in its joker lane at diff 2/3 ~983 m - 24 of 32 lone runs reset, 153 resets in the field: QUEUED BUG) -> MERGED (worker AX, worker/nookwedge b2ab8809) ?nookwedge: NOT the joker lane - the MAIN line's east hairpin just past the gap jump (540-553 m), joker or not. CAUSE: the speed plan's backward braking pass (ai/line.ts planSpeeds) counted full braking over the ~44 m the kicker throws the car, where its brakes do nothing; it landed ~28 m/s on a plan of 22, needed ~7 m/s2 to make the hairpin with 5.7, ran onto the bank and steepClamp stopped it. Diff 1's slower plan scrubs it. FIX (shared AI, switch): ai/airSpan.ts marks a kicker's flight to its landing table; no braking credited there, so the AI brakes before the kicker. Lone rally-4x4, 6 laps, 16 seeds - runs with a reset / resets / 6-lap mean: d1 0/0/420.7 -> 0/0/421.9 (+0.3 %, noise-level); d2 10/26/423.3 -> 0/0/406.9; d3 15/87/447.6 -> 5/6/410.1. 6-car field, 8 seeds, all resets: d1 27->22, d2 66->17, d3 164->69. Other RX: only L.A. Lively has ramps (its joker lane): resets 0/0, joker 0.3-1 s quicker, laps same. SECOND SITE ~1100 m (after the crossover, diff 3: 6 resets in 5/16 with ?nookwedge) -> MERGED (worker AX 1e6ada95) ?dirtbank: not the dirt - the line there is tarmac (mu 1.06) and the plan right; the car brakes 34->17 m/s turning in, the front saturates (slip 0.3 rad), runs 6 m wide onto mud and the bank. ai/planBrake.ts brakeLeft took the full cornering grip as the friction circle; with the switch 0.8 of it (COMBINED_SHARE). 0.9 / 0.85 do not fix it (3 / 2 runs of 16 reset). Lone rally-4x4 16 seeds x d1/2/3, both with ?nookwedge: Nitrous d3 resets 6->0, 412.1->403.9 s, off 27.2->16.5; COST ELSEWHERE (every tarmac bend entry): Slidden Hill +4.1/+4.5/+4.4 s (+1.6 %), Holjes +3.7/+2.1/+2.3, Pembreezy RX +3.3/+2.4/+2.2, Knobhill +1.0/+0.6/+0.7, L.A. Lively level; resets elsewhere 0->0, off-road within 0.4 s. FOREMAN: merged for the owner to judge (owner 12-13: slower on some tracks "not really an issue"); RECOMMEND keep (an AI that never wedges is worth ~1 %). OWNER 12-14: KEEP IT (phone test still to come). Joker cost data (8.5 / 2.8) not re-measured. Hashes off SAME. PHONE: &nookwedge=1 - Nitrous Nook at difficulty 3: AI land the jump and make the hairpin; results check: unfinished cars without a joker exactly 1.0 s earlier on Pembreezy RX, order unchanged. ?jokeridx: drive() held the main line's path/index after jokerStep/pitStep switched the state to a branch -> planDecel read past the branch's end; afterSwitch goes on from the new path: throws 1/24 -> 0/72, the guard reached 5/24 -> 0/24. Hashes off SAME. PHONE: &jokercost=1&jokeridx=1 (an RX race; jokercost shows only on an unfinished car's estimate). (C) the audio throw not reproduced (24 demo swaps, 8 menuchecks clean); weak leads: highway placeholder slots, game.car undefined at a session swap; the stack logging stays. (D) Killder: objcheck passes now (1375 objects, 0 moved, 4 runs) - the 6/1118 note was stale.
- [ ] COLLISIONS (queued, PLAN OK'd by the owner 12-13 "yes"): a hitched trailer never hits its own cab (the joint keeps them); from the moment it breaks free (pinFree / snapped) it is a contact body like any vehicle - its own cab, the player, cars, props - by weight; the contact pass runs whenever 2+ bodies exist (a lone rig with a free trailer included), not only with AI / traffic; rolled cars collide as drawn (as ?rollwall trailers); EVERY loose object (pallets, logs, pipes, crates ...) by the real two-body impulse by mass, like the container. Order: foreman's choice (owner "whatever order is best"). PART 1 MERGED (worker BC, worker/collide 50b7ba0a): ?freetrailer - BEFORE: a lone rig never ran the contact pass, so the cab drove THROUGH its free trailer (centre 0.95 m from the trailer's line); also at the pin break the trailer nose lay 2.1 m over the cab tail and the contact threw them apart in one step (cab +1.45 m, worst frame jump 1.95 m). ON: the pass runs for a rig whose trailer is free (cab stops 4.15 m off, trailer pushed 2.0 m); a trailer fresh off its pin stays out of its own cab's contact until the two have been clear once (break jump 0). Traffic rigs' trailers still not in the pass. ?rolledcar - a rolled car collides as drawn (rollfoot.ts from its own profile, roundness and tyres): 11 cars x 7 roll angles x 2 sides, median gap to the drawn edge 0.18 -> 0.06 m (hatch 90 deg +0.12 -> 0); left: tall narrowing bodies keep some air (Scanyah cab 30 deg +0.78 m, F1 wings +0.29). Frame cost: noise (highway 6 rigs + traffic, A/B twice). Hashes off SAME. PHONE: &freetrailer=1&rolledcar=1 - break a trailer free and hit it with your own cab; push a rolled car. OLD WOBBLY PIN (measured only): banking/bumps/contact NOT involved (typical load 0.5 % of the break); all 4 breaks are on the FIRST joint step of a NEW trailer after an AI put-back (lostTrailerTooLong -> aiReset/mendAiRig): pin gap 2.6-3.6 m, the joint's correction (JOINT_BETA) fires the cab 0 -> 120-134 km/h, impulse 2.4-2.7x the break -> the pin goes again, loop every ~6 s. Suspect (untested): clampWorld shoves the new trailer off the barrier at the put-back spot before its first step. MERGED (worker BC 42f61bde) ?rigputback: CAUSE proven - aiReset parks the cab half over the road edge nose turned, attachTrailer lays the trailer straight behind it across the run-off/wall, clampWorld shoves it 2.6-3.6 m sideways on step 1, the joint fires the cab to 118-134 km/h and the pin breaks (loop every 6 s); 2nd cause: a stuck put-back's trailer overlapping another rig's trailer. FIX (game/airigspot.ts): the AI rig put back as the player's (whole width inside the edge), the trailer laid along the road, cab AND trailer clear of every car/trailer, stepping back along the lap if not. 8 seeds, 60 s, 5 AI rigs: Old Wobbly new trailers broken within 3 frames 8 -> 0, first gaps over 0.5 m 2.8-3.8 m -> none; Thruston 0 -> 0 (gaps 1.22 -> 0). Other pin breaks (rolls, crashes) unchanged. HIGHWAY (worker BJ 385b12c7, merged): the 1-in-8 highway case was the PLAYER's own rig, not an AI: resetspot.ts resetOthers listed AI cabs but not their trailers, so your rig was put down on an AI's loose trailer, the contact pass shoved the cab 0.55 m, the pin broke; now (under ?rigputback) towed bodies are in the list for your reset too (highway 8 seeds: broke within 3 frames 1 -> 0, worst first gap 2.57 -> 0.10). LEFT: pressing R twice in one step breaks the pin (off and on, not looked at); recoverAI (rare exception path) untouched. Hashes off SAME. PHONE: &rigputback=1 - Old Wobbly with AI rigs: a put-back rig drives off with its trailer, no loop. PART 2 MERGED (worker BI, worker/collide2 47f19fd5) ?loosemass: every loose object meets a car by the real two-body impulse by mass (coneLong.ts twoBodyHit, the container's impulse made general; momentum ratio 1.00 for every kind that stays whole; was 1.9-2.5 light, 16-21 heavy; objects of 5 kg or less used to cost the car nothing). Lorries now meet objects at their nose/sides (the test reach is half the car + 1.5 m). Sliding objects slow at a constant 4.5 m/s2 (cone lane x20 at 60 km/h: 43 % -> 9.6 % loss; row 1.2 %; single cone 0.3 %). Banger/caravan/podium bounce as cars (CAR_E 0.25): a hatch into one still loses 76-84 % (physics at 900-1800 kg). Log pile of 6: 39.7 %. No NaN, no pass-through; frame cost noise. Hashes off SAME. PHONE: &loosemass=1 - drive into cones, pallets, logs, a banger.
- [ ] RACE NUMBERS (owner 12-14): ONE driver number 1-99, picked in SETTINGS next to your name, REMOVED from the garage paint shop; the game puts it on your car AUTOMATICALLY for every organised event (circuits, rallycross, rally stages, hill climbs, Dakar, ovals - anything with a grid or start order) and takes it off for free driving (highway, free roam, Test Centre); same rule in Test mode and Story; asked together with the name when Story asks your name at the start (until then, Settings). Not the same number as an AI in the field (the AI renumber around it). MERGED (worker BR 5334d496) ?racenum: Settings row -10/-/#N/+/+10 (NONE until picked, profile.raceNum, with or without ?names); the paint shop number row gone; the car wears it at an organised event (category.ts isOrganised: circuits, rally incl. Dakar/generated stages/hill climbs, rx, ovals; not roads or test) and none at free driving; AI never take your number; results "#27 YOU". PHONE: &racenum=1&names=1.
- [ ] NAMES - MERGED (worker BM 55860f35) ?names: 91 parody driver names (src/drivernames.ts, dealt by the race seed, no repeats) on the results table (#7 LOBE on a phone, full name wide) and podium; YOUR NAME + SAVE at the top of Settings (profile.name; YOU when empty); filter src/namefilter.ts + blocklist src/nameblock.ts: normalises spaces/dots/leetspeak/repeats, 73/73 bad caught, 55/55 innocent pass (Scunthorpe, Dickens, Essex, Penistone, Wankel, Fukuda, Nigeria...), "THAT NAME IS NOT ALLOWED". Mockups on the morning page. Left: highway racers unnamed, AI names do not avoid yours, Story name prompt later. PHONE: &names=1 - set a name in Settings, try a rude one, race. WAS: AI driver names on results; the player's name in Settings with a thorough filter; Story asks for its own name at start; studio name before publishing.
- [ ] OVERNIGHT: crash/part/liquid sounds into the phone report; housekeeping.

## 0b. TURINI PROPS ON THE ROAD (CI propcheck 12-13; never checked while ?turini was a switch)

- [ ] ?turiniprops MERGED 615f4725 (worker W): 9 solid props on Col de Turini's road. Cause (world/levels/turiniclear.ts offTheRoad): six corner blocks and a marshal were moved 8 m out from their OWN leg onto the hairpin's OTHER leg (the landing spot was only checked against props, never the road); one block's middle was off the road but its 5x5 body 2 m on it (movesOff tested the middle); an 18 m sponsor board (stagegen dressStageSigns, 'board' never moved) lay across the other leg. Fix: a moved block/crowd/small piece must clear every leg, a block/crowd whose body overlaps moves, a board on any leg is dropped. Every failing piece had no clear spot and was DROPPED (blocks 23 -> 16, crowds 27 -> 23, boards 24 -> 23, cones 3688 -> 3677). propcheck: off turini FAIL 9 (CI stays red on this until passed), on all clear. worldhash/simhash off SAME. Before/after pictures checked (a block + a crowd on the tarmac at a hairpin junction gone). PHONE: drive Turini's hairpins with &turiniprops=1 - nothing on the road, the hairpins not too bare.

## 0c. TRAILER PIN SNAP (found by worker U, player too)

- [ ] ?pinsnap MERGED ee782ba5 (worker U, split from worker/rigdrive): a cab roll over 5 rad/s snaps the pin, and the contact push read as a RESET (wasReset's position-jump test), so lineUpTrailer stood the trailer back up with its load. Now only vehicle.ts reset() sets car.rigReset and wasReset reads that; lineUpTrailer clears it (the other teleports, recoverAI / recoverCar, end in a reset). Proof (_pinsnap.mjs, Thruston, box, cab roll 8 rad/s + 1.5 m push): on the trailer goes over (side), load 10 -> 0, 41 pieces thrown; off it stands up, load 10 kept; reset lines it up in both. worldhash/simhash off SAME. PHONE: roll a Scanyah with a loaded trailer hard - the trailer should go over with it, not pop upright; RESET still lines it up.

## 0. OWNER REPORTS 12-12 (diagnosing, workers A/B/C; no fix yet)

- [ ] ?aitrailers REVIVED (owner 12-12 again: "in a race with a truck and you select a trailer in test mode, the AI will also have trailers and the grid spacing ... logically spaced out to fit, but still even"; first asked 12-08, coded 12-09 on worker/i-aitrailers 349d6321, never proven or merged): MERGED 1609c03c (worker P): grid even (each column 26.34 m apart = rig 17.34 + 9 m, no overlaps in 24 grids), no trailers without the player's; aiReset mends the rig; RIG_TIP_SHARE 0.45 caps the rig's planned grip by the trailer's tip point (rolls 21 -> 3 per 150 s); +6 ms median at CPU x4. BUT AI rigs race badly: Thruston no lap in 120 s (offs 27-71 s, folds 85 deg in 5/12, the R17 bend), oval laps 48-89 s vs 30-39 without trailers; the AI line does not know the trailer's width / pull. Existing bug (player too): a cab roll > 5 rad/s snaps the pin, the contact push reads as a reset and lineUpTrailer rights the trailer. FOLLOW-UP worker U (worker/rigdrive 72e38b28, not merged): ?pinsnap proven (only reset() lines a trailer up); the rig line (ai/rigLine.ts, speed at the trailer axle 0.6 of tip point, lean, keep-on) cut offs (Thruston 9.3 -> 5.2 s) and added laps (57 -> 62) but DOUBLED ROLLS (1.11 -> 2.42; oval 0.69 -> 2.13) and hits up - not merged. Retasked 12-13 02:15: why a lone rig enters R17 at 10 m/s against a 7 m/s plan, then the bunching, the lean kept only if 6 seeds show a gain. Not for the phone yet.
- [ ] AI SLOW FOR SNOW / ICE PATCHES (owner 12-12: "still slowed down slightly too much for patches of snow ... maybe slow down a bit, but aggressive braking maybe not appropriate, unless they are doing that for the corner anyway"; felt grip suggested). History: B3 felt grip MEASURED 11-04 not needed (slide / understeer feedback caught x0.7-0.85 unknown grip), ON HOLD; the AI plans by the covers drawn (snow, ice); ?wetrace (passed 11-07) set standing water NOT planned (ai/line.ts lineMu reads the ground under a puddle; 0/30/60/100 % of the loss measured the same -> none). QUEUED: measure first (snow and ice patches on a straight, a braking zone and a corner; speed trace, brake use, laps, offs, spins) at 0/25/50/100 % of the patch's grip loss planned, OWNER 12-12 DESIGN (?feltgrip): the base road surface stays known (option A); PATCHES are not planned in full - a short patch not at all, a SUSTAINED change (a long stretch of snow/ice on the line) predicted a little: ease off a bit before it, keep speed into it, NEVER slam the brakes or crawl (a gentle lift / light braking cap for a surface change; corner braking unchanged); each driver keeps a felt-grip number from its tyres (slip vs force, sooner for skilled drivers) that scales its braking points and corner speeds and recovers. Measure first (straight, braking zone, corner; snow, ice, water, oil; speed traces, brake pressure, laps, offs, spins) on every start / road / mode type; numbers to the owner. BUILT (worker K, worker/feltgrip 5e7425fa, not merged): ai/patchPlan.ts (bareMu = the layer base, damp; patch share 0 to 15 m, 0.5 at 60-250 m, 1.0 at 600 m+; plan never below 1/3... capped at 3x the patch grip), ai/driverFelt.ts (felt grip from slip > 1.6x peak, floor 0.6, 0.08-0.48 s by skill, recovers 0.25/s; vPlan x sqrt). Thruston means (snow/ice/oil/mud) lap loss off -> on: straight 10 m 0.81 -> 0.08 s, brake 10 m 0.93 -> 0.03, corner 10 m 1.82 -> 0.84, corner 60 m 4.52 -> 2.77 (offs 0 -> 0.8 s/run); 10 m ice on a straight 43 -> 21 m/s before, 43 -> 37 after. The owner's gentle lift cap MEASURED worse (corner 60 offs 12-19/run) - dropped, to tell the owner. aifieldsuite 48 races: neutral. Gaps closed (worker K, 120 s x 3 seeds, real game): the Dakar 5 km/h car was a staggered-start wait (felt grip 1); the base road is never a patch (Dakar/Sardinia grip = planned grip); snow runs on: 5-15 km/h faster, less time under 10 km/h, felt grip active (min 0.6, mean 0.94-0.97) - the plan reads lying snow at ~97-100 % of tarmac (runs under 250 m: 0.5 cap / 3x factor the dials if the AI is too fast in snow). Sardinia start stagger differs between runs (noise; no lap logging there). MERGED bc144094. Waiting for the phone test.
- [ ] OWNER PHONE 12-12 21:22 (session 3uyup6, highway, link with strapwear on, the strap fix in): (1) a CONTAINER that came off goes UNDER the flatbed once the flatbed has rolled onto its side (picture); (2) a loose container SPINS when a car hits it - too light; (3) transporter cars still hard to knock off: "happened once but I couldn't reproduce it - check it's working as intended; if so that's ok, it shouldn't happen too easily". DONE (worker T, merged 20440098): (3) live highway, 3 runs ~16 min ~4.2 km with hard brakes and weaves: 1 trailer contact (hatch ~6 km/h, strength 1.99 m/s under the 4.5 start), 0 pieces freed - traffic mostly avoids the rig, so a car coming off is rare, as the owner wants. (1) cause: a loose container was a 1.3 m CIRCLE at its middle (cones/coneConsts.ts DEBRIS); ?loosesolid gives it 13 circles along its 12.19 m (cones/coneLong.ts), overlap with a rolled trailer 2.44 m -> 0. (2) cause: transferMomentum ignored mass (object took car speed x (1+e), random spin); ?loosesolid: container real two-body impulse, 18 t, box I 231,800 kg m2, e 0.45; load pieces share by weight. Hatch into container at 30/50 km/h broadside: container 19.6/30.8 m/s -> 0.85/1.0 m/s, spin 2.2 -> 0.05 rad/s; the car recoils 7.4 m/s at 50 km/h (e 0.45; car-car uses 0.25 - asked). Suggestion: a rolled trailer keeps its upright collision width (invisible wall beside the thin drawn bar) - asked. Earlier plan: live highway knock log on the rig (every trailer contact: closing speed, impulse strength, wear, frees) vs worker R's at-rest table; the loose container vs the rolled flatbed (collision / z) and its mass and inertia against a car.

## 1. UNDER TEST (on the phone now)

- [ ] ?bowwave - REWORKED 12-09 (worker H, worker/h-bowwave): the V spray kept (start clamped to the real nose), plus ONE thin bow ripple ahead of the nose (render/bowwave.ts) that carries on ahead when the car slows below the wave's speed; side spray and wheel ripples unchanged. Not merged until the owner approves the picture.
- G2's ?tapfade (worker/g2-tapfade, f6ef15e2) is superseded by the passed TAP TO START on the loading page and will not be merged.
- [x] DISTANCE LAW + OTHER CARS' ENGINES - BUILT 12-06 as ?sounddist and ?aiengines (?sounddist PASSED 12-06, owner: "distance sounds seem to work properly and fade nicely" - the default, its switch and the old per-sound laws deleted; ?aiengines PASSED 12-06 on the phone, owner: "other cars' engines, yes ... it doesn't seem to be a problem" - the default at 6 voices, its switch deleted; ?sounddist still under test) (owner 12-06: "all sounds should be volume scaled by proximity ... louder sounds travel further"; other cars' engines with Doppler, ~10 cars, parked idling, reach 65 m). src/audiodistance.ts gainAt(distM, loudDb, nearM?) -> { gain, cutoffHz } (reach 20 m x 10^(dB/20), full to a tenth of it, inverse distance, a fade over the last 30 %, low-pass 4200 -> 1400 Hz): siren 22 dB, crashes 0-24 dB by size, scrapes 0-12 dB by speed, a crowd 6 dB near 20 m (off = each sound's old law). src/audioaiengines.ts + game/aiengines.ts: the nearest AI_ENGINE_VOICES cars, a car's own rpm / throttle / gear (carried traffic: from its speed), idle when parked, Doppler. Measured by tools/aiengcheck.mjs; the owner picks the voice cap N on the phone. Switches stay until the owner passes them.

The live list is `src/core/fixes.ts` FIX (a switch there = under test) and `src/testlist.ts`. Each
build's full record (what was built, every number) is in `TODO-DONE.md` under its round.

The 11-11 round (14 entries, 11 switches) passed 11-12, and the performance round (carcache,
carcull, the texture warm-up) and the stadium crossovers passed 11-12 ("mostly pass"), their
records in `TODO-DONE.md` (PASSED 11-12). ?underskin (the damage look), ?carparts (steps 1-6:
each car's own crash parts) and ?carshade (every closed car shaded) PASSED 11-17, the default
(TODO-DONE, PASSED 11-17, THE PASS BATCH 4). ?dmgmore (the rolled cars, dragging) PASSED 11-17, the default (TODO-DONE, PASSED 11-17, MORE DAMAGE).
?dmgmore2, ?marktrack, ?scanyah (the tractor) and ?tipping PASSED 11-17, the default (TODO-DONE). On the phone
now: nothing until the Scanyah trailer (?trailer) lands.
?resetclean (bugs 1 + 2, the reset) and ?lamps (bug 5, the headlights) PASSED 11-21, the
default (TODO-DONE, PASSED 11-21, RESET CLEAN AND LAMPS).
?trailer, ?boxhold and ?gridlen PASSED 11-21, the default (TODO-DONE, PASSED 11-21, THE
TRAILER, BOXHOLD, GRIDLEN).
?fpshud, ?marksage (tyre marks on big levels), ?blighty and ?flagfix PASSED 11-21, the default (TODO-DONE,
PASSED 11-21, FPS ROW, MARKS, BLIGHTY, THE FLAG).
(Their records: TODO-DONE, PASSED 11-17, THE TRACTOR AND THE TWO-WHEEL STATE; and MORE DAMAGE 2 AND
MARK TRACK.)
?pitlanes, ?aispeed, ?aiexit, ?aipedals and Spikes Peak (?spikespeak, ?spikeshort, ?spikemarks,
?spikestones, ?spikerocks, ?spikescree, ?spikeshadow, ?spikehaze) PASSED 11-29, the default (TODO-DONE,
PASSED 11-29).
?beached, ?nitrousnook, ?nnarmco, ?limiters, ?cooldown, ?pitmouth, ?crossovercross (the racing; its
tunnel look passed later, ?tunnelskew), ?reachskip and ?driftbrake PASSED 11-29, the default
(TODO-DONE, PASSED 11-29 (second batch)).
?resetdriven, ?resetfollow, ?fuel, ?fuelstart and car batch 2's last seven (?novice, ?gulfmk2,
?escourt, ?silica, ?sierrah, ?pugoat205, ?cinq) PASSED 11-29, the default (TODO-DONE, PASSED
11-29 (fourth batch)).
?nanguard (the highway freeze) PASSED 11-29, the default (TODO-DONE, PASSED 11-29 (fifth
batch)).
?drycoats (dry days stay dry), ?hillgrade and ?hillflat (the climbing highway, its ground flat
across), ?flowtraffic and ?wallmoves (the highway racers' flow and their FLASH at a traffic wall)
PASSED 11-29, the default (TODO-DONE, PASSED 11-29 (sixth batch)).
?looseline (the loose-ground line by skill, replacing ?pbzline) and ?shelsley (Shelsley Squalls)
PASSED 11-29, the default (TODO-DONE, PASSED 11-29 (seventh batch)).
?tunnelskew (every tunnel portal cut to its crossing) PASSED 11-29, the default (TODO-DONE, PASSED
11-29 (eighth batch)).
?gravelwear and ?gravelspin (the RWD climbs), ?wallshoulder (the highway racers' near side),
?pitpick (the pit box chosen on entering the lane) and ?classes2 (the car classes) PASSED 12-01,
the default (TODO-DONE, PASSED 12-01).
?upgrades (the upgrade levels, the agreed garage, SUSPENSION and BODY) and ?faults (QUALITY's
random faults) PASSED 12-01, the default (TODO-DONE, PASSED 12-01, UPGRADES AND FAULTS).
?pittiming (the AI's pit stop lap as the joker's) PASSED 12-01, the default (TODO-DONE, PASSED
12-01, AI PIT TIMING).
?aisight (the AI rework's F: the AI react only to the cars they can see) PASSED 12-01, the default
(TODO-DONE, PASSED 12-01, AI SIGHT).
?upgradelooks, ?rustgrade, ?paintlock, ?springcolours, ?upgradeprice, ?roadversions, ?hairpinfollow,
?pitstuck, ?cooldownplain and the car batches 3, 4 and 5 PASSED 12-02, the default (TODO-DONE,
PASSED 12-02).
?debrisgrid, ?venuegrid, ?prescot, ?shelsleywoods, ?stonesolid and Spikes Peak's drops (?spikedrops,
?dropblend, ?dropdepth, ?droplip, ?dropstreaks, ?dropposts) PASSED 11-28, the default (TODO-DONE,
PASSED 11-28, DEBRIS GRID ...). ?understeer and ?pitentry passed too (Worker A defaults them).

## 2. BEING BUILT

- THE RUST LOOK, TO REVISIT (owner 12-02, passing ?rustgrade: "pretty good ... maybe we can work
  on that later"): the graded rust (QUALITY 1-4; render/upgradeparts.ts paintRustCover) is the
  default; its look to be worked on later, with the owner.
- THE AI'S UPGRADES (owner 12-02: "AI should have random upgrades applied for a race, within spec
  for that race"; then, CHANGED 12-02: "let's not do the 0-2 steps above stock for now. Hold off and
  make sure they only vary in known race events [events with a defined spec]; otherwise they are
  stock"): ?aiupgrades (game/aiupgrades.ts) - an AI car's levels vary ONLY in a race whose event
  has a defined spec (a series' limits): each limited stat drawn between the spec's bottom and top,
  seeded by the race, the others at stock; its mods (levelMods), QUALITY's faults and (?upgradelooks)
  its looks. No event has a spec yet (raceSpec: none), so today NO AI CAR VARIES: each at its stock -
  a road version in a rally / RX class at its rally build, its class's own spec (?roadversions step
  e; the class itself, not random variation). WITH THE SERIES SPECS (docs/specs/upgrades.md
  "Series"; Story): the specs themselves; TEST's AI UPGRADES ON / OFF toggle comes back (built in
  f6fc0805, taken out while test races have no spec). The first build's interim window (anchor + 0-2) and its
  numbers (f6fc0805, 92888ffe): the AI field quicker by 1.3-2.8 s a lap, its best laps 0.4-0.7 s
  more spread, more contact on the circuits (5.3 -> 11.1, 10.0 -> 15.7 s a race).
- RESETS ONLY ONTO ROAD DRIVEN (?resetdriven, ?resetfollow and its Monaco fix): PASSED 11-29 (owner
  on round234: "Reset and all fuel pass / Car batch 2 pass"), the default (TODO-DONE, PASSED 11-29
  (fourth batch)).
- THE FUEL GAUGE, OPTION B: PASSED 11-29 (TODO-DONE).
- DRY DAYS STAY DRY (?drycoats) and THE CLIMBING HIGHWAY'S STUTTER (?hillflat): PASSED 11-29
  (owner on round242: "Stutter wasn't seen either / Dry pass too"), the default (TODO-DONE,
  PASSED 11-29 (sixth batch)); ?hillgrade, the climbing highway itself, PASSED with them (owner:
  "Yes all").
- THE HIGHWAY FREEZE (?nanguard): PASSED 11-29 (owner on round237: "Ok freeze fix works"), the
  default (TODO-DONE, PASSED 11-29 (fifth batch)).
- HIGHWAY RACERS FLOW THROUGH THE TRAFFIC (?flowtraffic) and THE TRAFFIC WALL'S STEP 1, FLASH
  (?wallmoves): PASSED 11-29 (owner: "Okay racers flashing pass"; "Yes all"), the default
  (TODO-DONE, PASSED 11-29 (sixth batch)). The wall moves' next steps (the hard shoulder,
  squeeze, nudge) each get a new switch of their own (Worker C); ?wallmoves is gone.
- THE LOOSE-GROUND LINE (?looseline, replacing ?pbzline): PASSED 11-29, the default (TODO-DONE,
  PASSED 11-29 (seventh batch)).
- THE OWNER'S LIST OF 11-21 ("digest and fit into the todo ... discuss anything needed before
  actioning"; each item gets a brief plan / the cause before any build, behind its own switch):
  BUGS
  1. RESET STUCK: after a reset the car sometimes cannot pull away - not the slippery-ground case
     (that is fine) - find it.
  2. RESET ROLLED: a reset sometimes leaves the car upside down, or keeps its momentum, after a crash.
     PASSED 11-21 (?resetclean), the default (TODO-DONE, PASSED 11-21, RESET CLEAN AND LAMPS).
  3. NO CHEQUERED FLAG at the finish (seen at Angle Sleezy); every AI race must have a finish.
     PASSED 11-21 (?flagfix), the default (TODO-DONE, PASSED 11-21, ... THE FLAG).
  4. TYRE MARKS CUT OFF in straight lines on one surface (Snoozuka, a couple of turns before the
     tunnel; other tracks too) - a ground-tile edge?
     PASSED 11-21 (?marksage), the default (TODO-DONE, PASSED 11-21, ... THE FLAG).
  5. HEADLIGHT GLOW drawn behind the lamp, on the car's own body: each car's lamps light only what
     a real one would, with their own shape and reach.
     PASSED 11-21 (?lamps), the default (TODO-DONE, PASSED 11-21, RESET CLEAN AND LAMPS).
  6. PEMBREEZY AI: odd behaviour - put back whatever the earlier "fix" changed so it drives like
     every other level; check the line for kinks, queuing, braking on straights (suspect: the
     brake-and-steer-to-avoid rule, to tune with the rest of the AI).
  AI (one phase, the AI rework / tune - 3e's case with it; ?pbzline's place taken by ?looseline,
  PASSED 11-29)
  7. THE AI WAITS behind traffic and the police dodge traffic better than racers - find the bug
     (fixes went in before); explain to the owner how the AI looks ahead; make it aware of other
     racers, traffic, police and angry (aggro) cars.
  8. TRAFFIC DODGES RACERS too, gently, by its drivers' skill.
  9. TUNE THE AI with the skill sliders across a range of levels: few crashes (not none), faster
     laps, real racing (rubbing, overtakes, the field moving - not a parade), first corners not
     chaos; fast cars in big packs on tight first corners crash too much now. OWNER 11-21: first-
     corner contact is OK but like real racing, not a pile-up every time; cars behind a crash weave
     and avoid it well and only sometimes add to it.
     THE OWNER'S TESTS FOR THE TUNE (11-21: "it should be possible to test and prove"), measured
     before / after on many levels, seeded, on the PC: (a) FASTER lap times; (b) crashes - mostly
     small, now and then a big one, not a pile-up every race; (c) NO random braking halfway down a
     straight (a per-car brake / lift trace on straights: zero without a real reason); (d) cars do
     not want to touch but are happy to run close (contacts down, close-running time up).
     OWNER 11-21: "we ideally want to TUNE our racer AI not change it - but do what's needed, discuss
     first as always": the sliders / numbers first; a code change only where a bug needs it, planned first.
     THE TUNE PLAN, owner yes 11-21 (?aitune, Worker A): K_BRAKE up on tarmac AND loose ("let the ai
     drivers correct" - no slow loose driving, no odd surface changes); the pedal feed-forward if
     dabbing stays; followers copy the leader's braking but still race; pile-ups by better dodging
     (faster reactions / prediction), NOT lower aggression; close-running clearance; the "why held"
     trace on the highway AND circuits. ONE BASE AI, highway-only tweaks only where essential.
     PASSED 11-22, the default (TODO-DONE, PASSED 11-22, THE AI TUNE): shared hazard awareness, the
     soft return, the steady brake pedal, the gap picker on the highway; ?aitune and ?gapcommit
     dropped; the reverse only when truly stuck - and out with room, sooner (REVERSE OUT WITH
     ROOM passed 11-22, TODO-DONE). Contact costs by kind (?contactcost) dropped 11-22;
     the slider sweep not run (owner 11-22: "I can test, no need for heavy tests atm"). GO ROUND
     EARLIER AND WIDER PASSED 11-22, the default (TODO-DONE, PASSED 11-22, GO ROUND EARLIER AND
     WIDER).
  10. ROLLING STARTS: after the GREEN the cars still move a bit uniform, as a block - each should
     race its own line from the green (owner 11-21: b). PASSED 11-21, the default (TODO-DONE,
     PASSED 11-21, THE ROLLING GREEN AND THE HIGHWAY FAN): each AI's own reaction at the green, a
     few jumping it, the start phase from the release; the highway start's slide to one lane fixed.
  11. AI HANDBRAKE use; drifting later (drift modes / tracks / events).
  FEATURES
  12. FLASHING: PASSED 11-21 (?lampflash), the default (TODO-DONE, PASSED 11-21, TRAILHEAL,
     CABGLASS, LAMPFLASH).
  13. FPS counter as a HUD-list toggle.
     PASSED 11-21 (?fpshud), the default (TODO-DONE, PASSED 11-21, ... THE FLAG).
  14. CAMERA SHAKE in crashes: it already exists (owner 11-21: "there is but it's ok let's leave it
     for now"; it may have changed since the camera keeps the player's car clear of the HUD). Parked.
  15. HIGHWAY: a city theme, Stockholm - PASSED 11-22 (?stockholm, ?keepright), the default
     (TODO-DONE, PASSED 11-22, GETAWAY STOCKHOLM, KEEP RIGHT, POLICE BY SCENERY).

- THE 11-16 QUEUE (every item owner-approved after a brief plan; details in each worker's TODO
  entry as it lands):
  - THE SCANYAH TRAILER (Worker A's joint, finished by Worker C), ?boxhold and ?gridlen PASSED
    11-21, the default (TODO-DONE, PASSED 11-21, THE TRAILER, BOXHOLD, GRIDLEN). Later trailer types:
    a flatbed with visible cargo first (owner: "I don't mind").
  - WORKER B (paused): damage items 4 and 3 passed 11-17, the default. Blighty Park
    RX and the Outer circuit: finished by Worker C 11-21 behind ?blighty=1 (3b below).
  - PIT STOPS (item 16 below): steps 1-2 PASSED 11-22, the default (TODO-DONE); step 3, FUEL,
    PASSED 11-29, the default (TODO-DONE). ?looseline (replacing ?pbzline) and ?driftbrake PASSED
    11-29. ?siren for the sound pass.

- SPEED, NEXT (owner 11-14 on PERFPASS: "Still seems to drop slightly at times / starting levels
  seems to drop / be slow"; "Pass, fix drops next"). From the phone reports (11-14, ?report=1):
  - LEVEL STARTS: the first ~5 s hold several 150-370 ms frames (Spa 25 of them): the ground and
    pictures made while driving. The LOADING SCREEN (below) does that work before the start.
  - THE FLY-IN (foreman, laptop CPU x4, tools/scratch/_flyprof.mjs, Spa): most of a fly-in frame
    is drawing every prop and loose object one by one (zoomed out: Spa's 8 000 trees and 3 329
    cones each frame; drawProps 1.76 s, drawCones 1.03 s of 4.55 s drawing), not the whole-level
    picture. See SMOOTH FLY-IN.
  - IN RACE: 0.3-0.6 % slow frames, nearly all ZOOMED OUT while new ground tiles go to the GPU.
    Measure first, then spread the uploads over frames (or paint ahead), behind its own switch.
    READ FROM THE REPORTS (foreman, 11-14 14:00-18:00, the owner's phone, 118 674 in-race frames
    after each run's first 600, the fly-ins and the phone's sleeps left out): 473 slow (0.40 %),
    329 of them 26-35 ms (one refresh missed); 72 over 50 ms (one in ~1 650 frames, ~27 s): our
    JS 32, GPU uploads 13, tiles 3, none of those 24. The one real cluster: YAS MARINA (night,
    heavy rain) - six frames of 81-299 ms DRAW (sim 5-15 ms, 2-3 uploads); Le Manky two of 39 ms
    draw. Next: what that Yas Marina draw is (night + rain + zoom), before any change.
  - MENU TAPS: the track lists' lengths and the rally stages' thumbnails PASSED 11-14 (TODO-DONE).

- THE LOADING SCREEN, THE RESTART FIX, THE SMOOTH FLY-IN and THE NIGHT FLY-IN: PASSED 11-14
  (TODO-DONE). Next on it: a LOADING BAR AT THE FIRST PAGE LOAD (owner 11-14: "There's no loading
  bar when the game first loads"): the same panel and bar from the page's first paint (index.html,
  before the code runs), filling as the code, fonts and menu thumbnails load, the blue flash, then
  the menu; behind its own switch.
- BOOT BAR (owner 11-14: "There's no loading bar when the game first loads"): PASSED 11-15 with
  the logo, the default (TODO-DONE).
- LOGO FADE (owner 11-15: no "cheap version of the logo first"): PASSED 11-15, the default
  (TODO-DONE). The test tools (navigator.webdriver) get no boot bar: they click to start at once.

- PASSED 11-15, now the default (TODO-DONE): the forest stage's build leak (and Croughed RX's
  bales), WANTED LEVEL LOST, the weather's notices on MOBILE only, the menu race's NaN, the RX
  walkthrough line. FROM IT (owner 11-15: "Seems ok yes"): the AI's wide-window read with a negative
  clock and a recovery that does not clear a NaN tyre wear - BUILT as plain guards, passed 11-15 with stopped-car avoidance
  (3a2 item 10 below).
- THE JOKER LINE ON ITS OWN ROW: PASSED 11-15, the default (TODO-DONE).
- THE AI EXTRAS (owner passed the list 11-15 morning; JOB 2, one switch each):
  2a. THE AI'S OWN PUT-BACKS BY YOUR RESET'S RULES (bug 4 Q8): BUILT behind the AI crash put-back rule (passed 11-15, the default)
  (FIX.aireset, game/ai.ts; testlist 'aireset'): a rolled AI once still and a too-injured one after
  its pause are put back as the stuck put-back is - from where it last was on the road but never
  ahead of where it is, the next spot 6 m further back while a racer is on it; on the endless road
  the hard-shoulder spot stepped back until clear of every car (you, racers, traffic). MEASURED
  (tools/scratch/_aiputback.mjs, the real game: an AI 30 m back down the run-off from its last spot
  on the road, its injury pause ended; then with that put-back's spot taken by another AI): off -
  put back 24-25.5 m AHEAD of where it was on Thruston, Knobhill RX and a forest stage, onto the
  other AI on Knobhill RX and the stage; on - 4.5-5.9 m behind, and 10.5-11.6 m behind with the spot
  taken, on no car. The endless road (twisty): a racer on the spot - on no car either way (the old
  spot already steps past racers; the traffic is the new part). In the field (tools/scratch/
  _stuckai.mjs, 180 s, seeds 1 and 2, Thruston / Brands / Knobhill RX / a stage / the twisty and
  the motorway): roll and injury put-backs 15 off, 16 on; ahead 0 / 0; onto a car 2 (the twisty)
  / 0; the stuck put-backs as before (98 / 93).
- THE GROUND AT THE ZOOM'S DENSITY + THE PC LOADING DRAW-IN, and THE HIGHWAY OFF-ROAD JERK:
  PASSED 11-15, the default (TODO-DONE).
- THE FRAME-DROP HUNT, PREP: ?gpustat=1 PASSED 11-16, the default with every ?report=1
  (TODO-DONE). The phone's numbers decide what next; nothing is changed yet.

## 3. OPEN, IN THE OWNER'S ORDER

- [ ] THE ROAD FROM HERE (owner 12-13, after a check of what is really built): DONE and in: the Settings screen (steering controls, SOUND, accolades, credits; sound menu shared with the pause menu), test mode's per-event difficulty, upgrades + faults + the garage (passed 12-01), ghosts, accolades, pit stops, the frame-rate pass, the tracks of every championship, ~120 cars. THE ORDER NOW: (1) finish this round (trailwheels, hissmatch, turinigrade) and clear the phone tests; (2) the AI PARKING CONTROLLER (B below) - BEFORE Story's first stage, because the DRIVER-ED / learner / driving-licence stage uses AI examples of parking and driving properly; (3) STORY MODE level by level, each tested by the owner, starting with the licence stage: save codes, rep, money and prices, the garage/upgrades in Story (upgrade steps 4-6 - race targets, series gates, road twins - land here as the rules of each event), the Story general difficulty in Settings; (4) the CHAMPIONSHIPS one by one, mostly RULES now (which cars, levels and limits may enter, rounds, points), since the tracks and cars exist; (5) the finishing pass (bug sweep, phone frame rate with full fields, loading if still wanted) and itch only on the owner's word; (6) MULTIPLAYER after Story works. Keep ticking items off here and the handover current as each lands.

- [ ] BEFORE STORY MODE - UPGRADE PATHS AND EVENT RULES (owner 12-07: "when we're done with the cars and we think we're getting close to starting story mode ... check that upgraded cars, road cars, there's enough that you can pick ... 5 at least, that you could upgrade and fit most of the race classes. So story mode can work. You can buy cars and upgrade and bring your car up to a few different race specs, or buy a new car and do the same ... make sure that when we do story mode and have races and events in there, that it's clear what a car requires for it. Before entering, and it won't let you race if you don't have a suitable car selected, i.e. in your garage chosen."): (1) a coverage tool: for every race class, the road cars whose upgrade ladder (carlevels / series gates) can reach it - at least 5 road cars per race class where real life allows; report the gaps and pad them in car batches; (2) story events show their car requirement (class / spec / gates) BEFORE entry, and entry is refused with the reason unless the garage's chosen car qualifies. Thin rally and RX classes are expected to fill this way (road cars upgraded), not by more race cars. ELIGIBILITY BY REALISM (owner 12-07, "let's just be logical"): (a) purpose-built-only classes - F1 and single-seaters, NASCAR, prototypes, SST - only with that class's own car (bought on the race-car marketplaces); (b) touring cars - a race touring car, OR a top-tier road car of the right type that meets the class requirements once upgraded; (c) off-road / trophy truck - a trophy truck, OR a maxed real 4x4 or pickup (Hilux, Land Rover-like), never a hatchback; (d) rally and rallycross - a maxed road car of the right type may enter, but a bought rally / RX car (then upgraded) is the better route; (e) never across types: a Peugeot 106 can never enter trophy trucks however upgraded, no road car in F1 or NASCAR. Each class lists the TYPES it accepts and the spec gates; the garage shows OUT OF CLASS with the reason.
- [ ] STORY MODE - OWNER ANSWERS 12-08 (the Story plan page, artifact 3kcpcQke6JeUk4JBDR5P54): saves = a copy/paste save code; championships 3-5 rounds; the clock stays constant real time (as now); missed seasonal events = majors seasonal, others any time; debt = a loan with interest sized by rep, short on repayment -> random cars taken as collateral + rep loss, no cars -> forced restart with an explanation; F1/top classes = a seat by rep or buying the car, whichever comes first; no travel fee (entry paid once, first time, unless Story restarts); tyre wear carries over, fixed in the Story garage for a fee; the end = complete every event, rep kept as the accolade. HUB = garage as the hub in a pixel-art scene: the car parked outside your house/garage (later by your trailer), menu on the left like the main menu; tap the car = zoom in and the garage around it (owned cars only), back = zoom out; tap the exit (a joker arrow) = the car drives out by single-lane country roads onto an endless highway while you pick an event, then takes the next exit and small winding roads to the event gates; later a lorry carries the race car; AI-driven following the taps; the house improves with rep; only finishing last costs rep (100). Licences beyond driving + ARDS: suggested to drop (rep gates instead), awaiting OK. Story vibe: suggested light career (a rival, short in-scene lines, no cutscenes), awaiting OK.
- [ ] OWNER 12-08 NIGHT ANSWERS: the Autograss Special and the Grass track class are CULLED (worker/g2-cull); the kei three cull is HELD - remind the owner on 12-09 (culling all three leaves the Smurt Roadstar alone in Sports up to 1.2 L); RESET keeps worn tyres (no change); the car transporter gets no car over the cab and no tilted deck, only the loose-cargo fixes as asked; the five SST tracks pass; WRC and Dakar tests on 12-09.
- [ ] STORY MODE - THE RIVAL (owner 12-08): never a person or face, only a car: fully blacked out, and no other car anywhere (test, road, AI, traffic, Story) is ever that black (paint palettes must exclude it). Appears at random in Story: in the hub drive between places and in highway races; drives up close, a speech bubble with its jeer, then speeds off very fast and drives perfectly. LICENCES (owner 12-08 "Ok"): only the driving licence and the ARDS race licence; rep gates the rest.
- [ ] STORY MODE - REPUTATION (owner 12-08 idea, plan stage): a rep number that mostly builds (OWNER 12-13: it CAN go down if you finish completely last, and in some other occasional scenarios; RESTARTING Story resets rep), from race results by position and damage, street and solo events (a highway run pays a little money, mostly rep), not getting caught. Low rep early: car dealers and others look down on you ("you can't afford this", dressed like trash). Rep can lock events and higher racing tiers ("not good enough / the field is full") and unlock them later; together with money it is the gate, used only where needed. Finishing story mode = completing (not winning) every event; the rep at that moment is kept as an accolade, and rep can still climb after. The game must still work with low rep (no dead ends). Keep it not too gimmicky. Fold into the Story plan page.
- [ ] STORY MODE - SEASONAL EVENTS (owner 12-07 idea): some events only run in their real season on the UK game clock (e.g. Pikes Peak in June, Monte Carlo / Turini in January, Safari in its slot, ice and snow events in winter), using the local-season climates (world/clock.ts climateOf). The calendar shows when each comes round. Not now: with story mode.


- [ ] SOUND POLISH PASS (owner 12-06: "can you do a pass over the sounds after our current work is in ... just volume. Check everything and smooth / quick fade on n outs on all sounds that need it - impacts should have no fade in for example"). AFTER the sound jobs in hand land (bits, rain/menu, distance + other cars' engines, tyre/liquid, crash layers). (1) LEVELS: measure every sound as heard in the game (offline render through the game's playback: engine families at idle / cruise / full, road, rain, wind, crowd, siren, crashes by tier, parts, tyre, liquids) and report one table of dB against the engine; the owner judges by ear, balance changes are proposals. (2) FADES: every one-shot ends with a short fade (no click on a cut tail), every loop starts and stops with a quick fade (no click), voice stealing fades; IMPACTS (crashes, thuds, pops, knocks) keep a hard start - no fade in. A check tool lists each sound's start/end slope so a click is caught. (3) DUCKING (owner 12-06: "perhaps we need to sidechain some things so the impact in crashes and stuff cuts through the other sounds"): a short duck of the engine / road / loops under a crash impact (sidechain), proposed with numbers and demos for the owner's ear.
- [x] SOUND POLISH PASS (DONE 12-06, owner approved the ducking at 6 dB and every level proposal; in the test list: soundpolish) (owner 12-06: "can you do a pass over the sounds after our current work is in ... just volume. Check everything and smooth / quick fade on n outs on all sounds that need it - impacts should have no fade in for example"). AFTER the sound jobs in hand land (bits, rain/menu, distance + other cars' engines, tyre/liquid, crash layers). (1) LEVELS: measure every sound as heard in the game (offline render through the game's playback: engine families at idle / cruise / full, road, rain, wind, crowd, siren, crashes by tier, parts, tyre, liquids) and report one table of dB against the engine; the owner judges by ear, balance changes are proposals. (2) FADES: every one-shot ends with a short fade (no click on a cut tail), every loop starts and stops with a quick fade (no click), voice stealing fades; IMPACTS (crashes, thuds, pops, knocks) keep a hard start - no fade in. A check tool lists each sound's start/end slope so a click is caught. (3) DUCKING (owner 12-06: "perhaps we need to sidechain some things so the impact in crashes and stuff cuts through the other sounds"): a short duck of the engine / road / loops under a crash impact (sidechain), proposed with numbers and demos for the owner's ear.

THE ROAD TO THE FINISHED PRODUCT (owner 11-22: "that's about right"): 1 ghost + accolades (PASSED
11-22: TODO-DONE, PASSED 11-22, GHOST CARS AND ACCOLADES), the stage fixes, SPIKES PEAK; 2 PIT STOPS; 3 LOADING + PERFORMANCE (a steady 60 fps: the catch-up spike PASSED 11-22, TODO-DONE; the wins 2-6 to
measure); 4 the new
rallycross tracks + Old Wobbly; 4b 40 MORE CARS (owner 11-22: "before sound and story so it's padded
out and ready", in batches of 10; NO REPEATED CARS - a race / rally / RX / Dakar version is the road car
UPGRADED to that spec, not a second car; the EXISTING PAIRS - Saxo VTR / Saxo Max, Clio RS 200 / Clio Cup,
Fiesta / Fiesta RX and any others - MERGE into one car with upgrade paths when the upgrade system comes); 5 SOUND + SETTINGS (G); 6 UPGRADES + GARAGE + STORY (H, the plan
discussed with the owner first, any time); 7 the CHAMPIONSHIPS (3c). Then MULTIPLAYER (I).
Foreman's rough estimate 11-22: 6-8 weeks at the current pace.
STATUS 12-05: 1, 2 done; 3 the frame-rate pass done (perfpass, spikecap), LOADING HELD (owner 12-05:
"loading feels okay ... hold off until later", measure first when it comes); 4 done (Nitrous Nook =
the Glen Hellish brief, Crossover Cross = Swapsies, Old Wobbly, all PASSED); 4b done (car batches 1-5,
100 cars in the roster); 6 upgrades steps 0-3 + 7 PASSED 12-01 (H below: steps 4-6 open). NEW CARS
(owner 12-05): always the ONE CAR system - check roadversions.ts / carlevels.ts / upgradeparts.ts
first; every new car gets its levels, upgrade paths and the visuals for them.
ORDER (owner 12-05): NEXT 5 SOUND + SETTINGS (G); then STORY, built from its start level by level, each
tested by the owner; more cars and the unbuilt levels alongside. H's race targets (Saxo VTR -> Max)
not needed now; series gates only once Story is built. Smoke pool by screen size: BUILT (worker/a-puffscreen b9c0a087, not stacked) and PARKED until the
owner can test on a computer (on-screen AI cuts 941 -> 0 at 1280x720, but a whiteout and ~2x the puff
draw time when full; foreman recommends drop). SILENT PHONE = NO SOUND (owner 12-05: keep it so).

- PARKING CONTROLLER (B, LATER - owner 11-30 "Okay A now, B later"; plan it with the owner before
  building): its own module (beside the pit stop and the drive-out, sharing ai/revRoom.ts's room
  read) - a target position AND heading with a tolerance, short forward and reverse arcs (a 2-3 move
  reverse-in), crawl control (~1-2 m/s), a read of the room round the spot (props, walls, cars - today
  the AI only reads along the road ahead), give up and retry. For: AI cars in car parks (looks),
  parking examples, then harder parking scenarios; the PARKING exercises and PARK-ON-THE-TRAILER
  events (docs/specs/levels-events.md). Today's low-speed control: forwards along a path only; the
  only reverse is the stuck drive-out (ai/driveOut.ts: 1-3 s back, the wheel turned, 3 tries).

### 3a. The owner's list (11-10: "Add this to the todo and work thru it logically"), round 5

ROUND 5, LOADING AND SPEED:
13. The first load is long, and a circuit loads slower than "I'm able to drive faster than circuits
    even load in an f1" - fix.
14. If a wait cannot be avoided: a loading bar of our cars driving right to left into a traffic jam
    / a wall, crashing and stacking.
15. A performance pass once the list is recorded and its simple parts fixed.
    Owner 11-10: "loading is only if we need it hopefully our performance pass will solve this and
    frame rate dropping below 60 on some tracks with large grids" - so the performance pass FIRST
    (the load times and the big-grid frame rate), the loading bar (14) only if a wait is left.

### 3a2. The owner's list of 11-13 (bugs first, then tracks: "Do all tracks first", then cars)

GO 11-14 (owner: "yes ok to all", "bugs first"): the BUGS (1-10) now, in order, each behind its
own switch; EVERY FIX CHECKED GAME WIDE (owner: "F1 bug jsut f1 cars or all cars make sure fixes
like this get checked game wide / Same for the next"): a car fix on every car, a reset or HUD fix
in every mode (circuit, RX, stage, highway). ITCH.IO: only when ALL these bugs are fixed and
passed, with solid features only (owner: "Only after all bugs").

BUGS (each behind its own switch, measured, then a test link):
1-2. FRONT TYRES and the ROLLED CAR'S SIDE: PASSED 11-14 (TODO-DONE).
1b. BUG 1 CONTINUED, THE FRONT TYRE SMOKE: PASSED 11-15, the default (TODO-DONE).
3. THE HUD COVERS THE PLAYER'S CAR: PASSED 11-15, the default (TODO-DONE).
4. RESETS NEVER AHEAD, NEVER ONTO A CAR, THE POLICE LEFT: PASSED 11-15, the default (TODO-DONE).
5. WRONG WAY ON HIGHWAYS too quick: PASSED 11-15, the default (TODO-DONE).
6. A HIGHWAY RACE WON BY PULLING AWAY while OFF THE ROAD: PASSED 11-15, the default (TODO-DONE).
7-8. ROLLING STARTS HOLD A SPEED and STUCK AI AND TRAFFIC: PASSED 11-15 (TODO-DONE).
9. AI SLOW ON SLIPPERY SURFACES, and the PACE dial: PASSED 11-15, the default (TODO-DONE), the
   live pause-menu dials removed; the AI DRIVERS presets settled (skill +0.10, risk / aggression /
   PACE +0.03 on every difficulty; values and numbers in TODO-DONE). LEFT AS BUILT (no owner
   decision): the MISTAKES THAT SPIN (ai/driverSlide.ts spinChance, spinSteer) - inert in
   practice, 0 spins in 160 runs (the most a car turned from one was 0.66 rad; a spin is 1.22).
10. HIGHWAY AI AND ONCOMING TRAFFIC, and two racers put back onto one spot: PASSED 11-15, the
    default (TODO-DONE).
    STOPPED-CAR AVOIDANCE + THE TWO GUARDS (with the start fix): PASSED 11-15 ("Much better", "Yes"),
    the default (TODO-DONE).
    ROLLING STARTS ON THE SINGLE LANE (owner 11-15: "Rolling start on single lane roads tho seem to
    suffer from the start issue ... It's bad"; "they weave out of oncoming traffic and brake because
    someone weaved and then it gets worse and they don't dodge well enough"): BUILT behind
    the rolling-start fix (passed 11-15, the default) (FIX.rollfix; ai/driverDrive.ts plannedLat, ai/driverTraffic.ts; testlist
    'rollfix'). TRACED (tools/scratch/_rollstop.mjs, a per-car trace at the twisty road's green):
    the racers read the cars from where they MEANT to be across the road before the oncoming car's
    keep-to-your-side clamp, so an oncoming car in its own lane was "in the way" and FOLLOWED - its
    speed, coming at them, made their target -3 to -20 m/s: the field braked to a stop at the green,
    then the stopped-car brake judged the stopped cars and the chain went on. The same start before
    stopped-car avoidance (round57, pre57 worktree): twisty 54 / 55 km/h in the 10 s after the
    green, spread 224 / 252 m; Deaf Valley 58 / 59 km/h, 219 / 243 m - as bad: it was the
    oncoming-car read, not the new brake. FIX: where I mean to be is kept to my side while an
    oncoming car keeps me there; an oncoming car beyond my side's limit is passed, not followed;
    the gap picker's room and the brake's plan never into the other way's lane then; and the
    stopped-car brake: no car counts as stopped through a rolling start's formation and 2 s past
    its green, and "much slower" is under half my own speed (no 5 m/s floor). MEASURED
    (_rollstop, seeds 1 / 2, off / on; 10 s after the green: the car-s judging a stopped car, the
    racers' mean km/h, the field's spread / largest gap; to 60 s: brake events, chained, touches):
    - twisty: judging 10.3 / 10.5 -> 0.0 / 0.3; 54 / 55 -> 95 / 102 km/h; spread 225 / 253 ->
      75 / 189 m (largest gap 210 / 234 -> 36 / 146); brake events 6 / 53 -> 14 / 8, chained 0 /
      1 -> 0 / 0; touches 5 / 8 -> 6 / 1.
    - Deaf Valley (single lane): 8.9 / 5.3 -> 1.0 / 0.5; 58 / 60 -> 90 / 91 km/h; spread 219 /
      249 -> 120 / 173 m; brake events 11 / 21 -> 3 / 11, chained 2 / 0 -> 0 / 1; touches 5 / 3
      -> 4 / 5.
    - dual, motorway, Deaf Valley dual, Naffcar, Dieatona: the start the same (10 s spread and
      speed equal); judging to 60 s dual 1.3 / 34.9 -> 1.2 / 43.5 car-s, motorway 24.4 / 13.2 ->
      11.7 / 11.2, Deaf Valley dual 0 / 17.5 -> 0 / 1.3, Naffcar 13.0 / 30.3 -> 12.5 / 15.6.
    - Stock Car: 106 / 41 brake events (48 / 23 chained) off, 115 / 38 (55 / 21) on, touches
      68 / 44 -> 71 / 43 - unchanged by this; before stopped-car avoidance 69 / 54 touches, the
      same 72 / 74 km/h. Its pile of touches is the oval's own (19 cars in a short bowl).
    STANDING GRIDS AND RUN-INS (the "much slower" change reaches circuits too): _gridstart Brands
    and Knobhill RX seeds 1, 2: 100 m / 250 m times and spreads identical off / on, touches in 30
    s 55 / 33 -> 60 / 32 (Brands), 30 / 52 -> 36 / 53 (Knobhill). _pileups 240 s seeds 1-3:
    Brands touches 291 -> 257, per incident 2.75 -> 3.29, per 10 km 3.55 -> 2.61, into a stopped
    racer 23 -> 34, at 15 km/h+ 77 -> 77, lap 86.5 -> 86.7 s; Knobhill 354 -> 348, 3.37 -> 2.88,
    4.83 -> 5.64, 53 -> 60, 107 -> 109, lap 57.5 -> 58.0 s (these swing 10-20 % by seed).
11. MINIMAP (fuel stations, slip roads, police): PASSED 11-15, the default (TODO-DONE).
12. CHEVRON BOARDS by the real-life rule: PASSED 11-15, the default (TODO-DONE).
13. BARRELS (crash cushions): PASSED 11-15, the default (TODO-DONE).
14. PARKED POLICE wake when passed with a star; speeding past one gives a star: PASSED 11-15, the default
    (TODO-DONE). OWNER 11-15: the wake counts for ANY driver with heat ("Everyone breaking the law"); 60 m
    witness OK; no cap or spread needed ("police already bother whoever is nearest").
15. TRAFFIC LEAVES BY THE SLIPS, STOPS FOR FUEL, JOINS FROM THE ON-RAMPS: PASSED 11-16 with the rates
    raised to a measured 2 in 12 / 5 in 40, the default (TODO-DONE).
15b. FUEL MISSES CARRIED ON: PASSED 11-16, the default (TODO-DONE).

RACE TRACKS:
16. PIT STOPS - steps 1-2 PASSED 11-22, the default (TODO-DONE, PASSED 11-22, PIT STOPS): the pit
    lanes, your stop, the AI's stops, the signposting, your box's colours, fresh tyres at 50 C.
    Step 3 FUEL (?fuel, the owner's plan of 11-22: real rates, REFUEL NONE / TO THE END / FULL, the
    gauge, a dry reset's splash and penalty) PASSED 11-29 with ?fuelstart, the default (TODO-DONE,
    PASSED 11-29 (fourth batch)). OPEN: the Nordschleife's GP circuit and pits, later.
    - ?pitlanes PASSED 11-29, the default (TODO-DONE, PASSED 11-29).
    - DECIDED 11-23 (the owner: "make fuel and pit stops on any track with pit stops available";
      the start amount left to us, the foreman's call): fuel is ON wherever pit stops are; a race of
      3 laps or fewer starts with the race's fuel and the 1-lap margin; a race over 3 laps starts
      with HALF the race's fuel and the margin (as far as the tank holds) - always one stop; the AI
      the same (?fuelstart; PASSED 11-29, the default).
    - ?pitmouth (every pit lane's mouths joined to its road; a layout none of whose pit lanes
      meets its road has no pit stops - Cadwallop Club, Snotterton 100, Anglesleazy Club) and
      ?cooldown (the AI's cool-down lap) PASSED 11-29, the default (TODO-DONE, PASSED 11-29
      (second batch)).
    The answers (kept for step 3 and later):
    - ON in F1 / GT / endurance-type real races of MORE THAN 3 LAPS on proper circuits over ~2 km; off
      for sprints, rallycross, stock cars, stages, the highway; test mode: a PIT STOPS on/off option.
    - COMPULSORY only where the real rules make it so (F1 dry: two compounds); extra stops always allowed.
    - Pit lanes: the 20 venues with one mapped; ADD Le Manky and the Nordschleife from the map data.
    - The stop: the driver stops in the box THEMSELVES (no auto-steer; 30 %+ in the box opens the picture
      menu: repairs, tyres same again / wets / slicks / the car's own choices); its time = the player's
      own taps + ~0.5 s, then the race start's GO reused. No pit crew.
    - Fuel: every car carries fuel (its weight counts), topped up per race automatically, refuelling only
      where a race needs it; charged in career / story later.
    - Pit lane: automatic limiter, no penalty. AI: the same rules, a short skill-based delay for the menu.
    - Cost: free in test mode, charged later.
    - THE MENU (owner 11-22, with the owner's icons and mock-up in Desktop/G/owner-art/pitstop, NOT in the
      repo): our normal menu style (no mock-up banner), only the title PIT STOP a bit bigger; one row each
      TYRES / REFUEL / REPAIR with the owner's icons cut out with their glow at our pixel size ("let's try it
      and see"), a bar and value each (wear %, fuel %, damage %); then CONFIRM & GO (the GO) and CANCEL (leave
      with nothing done). TYRES keeps the agreed choice (same again / wets / slicks / the car's own) - the
      mock-up's single REPLACE is wrong. REFUEL only where a race needs refuelling (fuel on the HUD maybe
      later, if it fits nicely). REPAIR all or nothing. Prices: FREE in test mode, $ in Story.
    - THE STOP'S TIME (owner 11-22): the taps + ~0.5 s PLUS the work - repairs and refuelling OVERLAP
      (the longest counts, not the sum); worse damage takes longer to repair; fuel by the litre.
    - THE PLAN'S ANSWERS (owner 11-22): pit-lane limit 60 km/h (the limiter light only); the compulsory stop
      = ONE STOP FOR FRESH TYRES (more tyre types, F1 compounds, later), +30 s at the finish if missed; the
      race runs on while you are in the menu, the AI the same; your box = your grid slot's, in the pit lane;
      fuel after the first build. THE NORDSCHLEIFE: no pit stops now, LATER the GP circuit and its real pits.
      Le Manky's 24-hour pit lane traced (worker/pitstops 5254c8a3, scenery, behind ?pitstops).
    - FUEL ON THE HUD (owner 11-22, with step 3): portrait - on the right, under the HUD stack (below the
      FPS panel); landscape - on the left, under the minimap (the owner's circled screenshots).
    - NO RESET IN THE PIT LANE (owner 11-22): a reset in the pit lane puts you back on the track at the
      pit lane's entrance.
    - WALKTHROUGH (owner 11-15: "Make sure it's all explained in the walk thru the first time an event of
      that type ect starts"): the event rules walkthrough (guide.ts RULES) gets pit-stop cards shown the first
      time a race WITH pit stops starts: the pit lane and limiter, stopping in your box, the menu, compulsory
      stops where they apply, fuel.
17. LITTER / JUNK on race tracks: very light (props we have). To discuss.
18. F1 vs WORLD CIRCUITS in the menu: PASSED 11-16, the default (TODO-DONE, PASSED 11-16, THE PASS
    BATCH 3).
19. LOW RANGE: PASSED 11-17, the default (TODO-DONE, PASSED 11-17, LOW RANGE).

TRACKS (after the RX queue in 3b): DRIFT tracks (none yet; the drift cars exist), PIKES PEAK, other
hill climbs and time attacks.

CARS (after the tracks; FIRST: every car's updated pictures, its rolls and its damage, checked;
"Don't build new cars until that's settled"). A few of each type, real-life copies with parody
names: lorries and artics with CARGO a separate option (flatbed, box, haulage, military, fuel,
milk: fuel and milk spill), a car transporter (loaded and empty), vans, 4x4 trucks, trophy trucks,
Dakar support trucks, a monster truck, Land Rovers, Range Rovers, touring cars, more rally / RX /
Group B, the Toyota TS010 and the Rebellion (Le Mans prototypes), a Porsche 911 GT3 R, a Caterham,
Clio Cup, Saxo Max; buses (school bus, bus, double decker) and everyday cars (Focus, Ibiza, a
"Freeari", Mercedes, Audi, electric: Tesla, BYD and worse) as TRAFFIC and drivable. The Pikes Peak
cars: the Hoonigan pink Porsche, the BMW E36.
CAR TOOLS (owner: "tools first"): BUILT 11-15 - tools/newcar.mjs <id> (every check for one car on
one sheet, shots/newcar/<id>/) and tools/newcarstart.mjs (a new car's starting row from the nearest
car, the real numbers filled in); NOTES "Tools worth knowing". The real cars' published top speed
and 0-100 are in tools/lib/realfigures.mjs (EST where marked; none for the builds and classes).
FOUND while building them (nothing changed): src/carstats.ts, the garage's measured numbers, is
out of date for the Formula Won (saved 347 km/h, 2.8 s, 32.3 m, 1.83 g; measured now 349, 2.9,
34.0, 1.87 - re-run tools/carstats.mjs); tools/tyrecheck.mjs's full run fails 5 of its claims on
the base (the burnout and drift times of the hatch-rwd, the muscle car, the F1 and the Naffcar: the
tyres heat faster than its limits; it is not in CI) - its --car mode shows those times unjudged.

THE 10 NEW CARS (owner-approved names 11-16; one switch and one hand-back each; src/newcars.ts):
1-7 PASSED 11-16, the default with the launches (owner: "all pass apart from my earlier comments"):
   the Porch 911 GT3 Arr, the Caterpillar Seven, the Fjord Transfit, the Fjord Effing-150 Trophy
   Truck, the Honder Civvic Type Arr BTCC, the Lend Rover Defunder 110, the Fjord Focust ST - their
   records in TODO-DONE (PASSED 11-16, THE NEW CARS 1-7 AND THE LAUNCHES). The Mini that never
   spins at a launch: left for now (owner).
   THE FOCUST AS A HATCH and THE SHORT-LAP CREDIT / ROLLGUARD: PASSED 11-16, the default
   (TODO-DONE, PASSED 11-16, THE PASS BATCH).
   OPEN, one switch and one hand-back each:
8 / 8b. THE CLEO CUP (now the Clio III Cup) AND THE CLEO RS 200, THE TRANSFITS LWB AND SWB, the
   Saxo Max, the Strange Rover and the Saxo VTR: PASSED 11-16, the default (TODO-DONE, PASSED
   11-16, THE PASS BATCH).
9 / 10. THE TS010 (reshaped) AND THE ROUTEMONSTER (its wheels, glass, mirrors), and cars 13 / 14,
   THE TESLA and THE M4 GT3: PASSED 11-16, the default (TODO-DONE, PASSED 11-16, THE PASS BATCH 2).
   The two-wheel tipping state (?tipping) and the Scanyah tractor (?scanyah): PASSED 11-17, the
   default (TODO-DONE, PASSED 11-17, THE TRACTOR AND THE TWO-WHEEL STATE). Every car's own crash
   parts (?carparts) and the shading (?carshade): PASSED 11-17 (TODO-DONE, THE PASS BATCH 4).

### 3b. Tracks (the venue helper builds, the foreman reviews, the owner passes; one switch each)

- THE ROC STADIUMS ARE ENOUGH (owner 11-12: "I think that's enough stadiums haha unless the track
  is really special - we have enough for a short championship or two"): Wobbly, Stade de Prance and
  The Bird's Mess built; ACCORDION STADIUM (Sydney 2025) and DUSSELDORK ARENA (2010-11) not built
  unless their track is really special.
- X GAYMS RALLYCROSS, the course L.A. LIVELY: PASSED 11-13, the default (TODO-DONE).
- NEW RALLYCROSS TRACKS (owner 11-10: "keep the originals" - the old stages stay as they are; "Side by
  side ace make them all or at least 4+"). QUEUED for the worker after the performance audit. Owner
  11-13: the REAL ONES FIRST - Holjes, Croft's RX layout, Pembrey, Blyton - then a NITRO-STYLE one
  OUTDOORS (not a stadium: a gap jump over the track, a crossover bridge, banked dirt turns), then
  the HEAD-TO-HEAD SWAP-OVER (two parallel lanes crossing on a bridge, mixed tarmac and gravel).
  NAMES (owner 11-13: "Ok yea names work"): Holjes = HOLY JEEZ (PASSED), Croft RX = CROUGHED RX (PASSED; its own
  full-size level of the Croughed venue; the half-size circuit unchanged), Pembrey = PEMBREEZY, Blyton
  Park = BLIGHTY PARK, the Nitro-style one (after Glen Helen) = GLEN HELLISH (built as NITROUS NOOK, PASSED 11-29), the swap-over = SWAPSIES (built as
  CROSSOVER CROSS, PASSED 11-29). Real (traced, real tarmac / gravel
  split, real jumps, real joker), at FULL SIZE as the other short courses (NOTES: track scale), not
  stiff or boring, with the props pass and the barrier check in the first hand-over (NOTES: every
  new track). One switch each. PEMBREEZY ALSO AS A ROAD CIRCUIT (owner 11-13: "Pembreezy for an all
  tarmac race track too"): the Pembrey circuit, all tarmac, at share 0.5 like the other circuits,
  from the same map download as its RX lap. SHARE THE BUILD (owner 11-13: "use the same track where
  possible to save reloading / rebuilding"): a venue's layouts at the SAME scale share one build
  (world/venue.ts venueBuild), and each level, once built, is kept for the session; a short course
  at full size (share 1) beside a half-size circuit is its own build of the same map data.
  HOLY JEEZ PASSED 11-14: TODO-DONE.
  HOLY JEEZ FIRS PASSED 11-15: TODO-DONE.
  CROUGHED RX PASSED 11-15 WITHOUT A JOKER (owner: "no joker if it's not there in real life"):
  TODO-DONE.
  PEMBREEZY (the circuit and Pembreezy RX) PASSED 11-16 with its fences tidied: TODO-DONE. OPEN
  (owner 11-16: the tyre walls "fine as they are").
  BLIGHTY PARK (the RX and the Outer circuit) PASSED 11-21, the default (TODO-DONE).
  THE RX's PUT-BACKS (owner 11-16: "investigate", ~32 a 20-AI race, half at lap 1200-1300 m): FOUND
  (tools/scratch/_pbzoff.mjs - the racing AI alone, rx-super, difficulty 2, seeds 1-5 x 5 laps, every
  excursion past the edge + 1 m off the joker lane; a per-step trace of the driver's target speed,
  pedals and held drift): off the road 42.1 s in 25 laps, 25 excursions, all on the outside of three
  places in the gravel section, 13 of them within 1.5 m of a bale or tyre stack (Croughed RX 0-3.7 s,
  0-2; Holy Jeez 8.5 s, 2; Knobhill 10.4 s, 10 - the same tool and car):
  - lap 1200-1230 m, the left-hander after the gravel hairpin, toward the joker's mouth (out 1.3-14 m,
    the Armco and bales between the lap and the joker lane): the HELD DRIFT on loose ground starts on
    the approach (1170 m) and holds the throttle (0.3-0.8) with no brake through it (ai/driverPedals.ts
    pedals: no brake while drifting), so the car reaches the apex at 72-77 km/h against its 50 km/h
    plan and runs wide; or, drifting at the apex at the plan's speed, the drift's throttle carries it
    out.
  - lap 1310-1355 m and 1440-1545 m, the gravel S-bends: the racing line swings to its 1.6 m margin
    (ai/line.ts LINE_MARGIN) at the outside edge on each exit and the car, at the plan's speed (1330)
    or at full throttle out of the bend (1450-1480, 64-88 km/h), runs 1-6 m past it onto the grass,
    where the bale rows stand 0-3 m off.
  In a race those cars are hit or stop in the bales and are put back. PROPOSED (owner to choose; no
  change made): (1) LEVEL DATA, behind a switch - Pembreezy RX's line kept further from the edge on its
  gravel (a level field for loose-sector line margin). MEASURED as a throwaway (the same tool, not
  kept): 2.6 m -> off 21.0 s, 15 excursions, 1 by a bale, the 25 laps +39 s (~1.6 s a lap); 3.6 m ->
  15.2 s, 13, 2, +18 s. The 1200 m corner stays (its cause is the drift). (2) THE AI (shared, needs the
  owner's OK): no held drift while the car is over its speed plan (brake first) - every loose level
  would change. (3) Bales further out at the three exits - hides it, not proposed.
  OWNER 11-16: fix 1 and fix 2 YES, fix 3 no ("Fix it don't hide it"); "ideally not be a new system
  just a tune of an old one".
  FIX 1 BUILT behind ?pbzline=1 (FIX.pbzline; Level.looseLineMargin, set on Pembreezy RX only; ai/line.ts
  looseLimits - the line's own edge limits, the LINE_MARGIN it keeps, made LOOSE_LINE_M on the level's
  loose sectors; testlist 'pbzline'): 2.6 m in the commit (the owner picks 2.6 or 3.6).
  MEASURED (_pbzoff, the AI alone, 25 laps; off / 2.6 / 3.6): off the road 52.8 / 41.0 / 15.3 s,
  excursions 31 / 24 / 9, within 1.5 m of a bale or tyre 14 / 7 / 1; the 25 laps 2015 / 2030 / 1999 s
  (no lap-time cost to read: the earlier throwaway gave +39 s at 2.6 and +18 s at 3.6 - noise at 25
  laps; the same tool's base run gave 42.1 s and 52.8 s off on two runs). THE FULL FIELD
  (tools/scratch/_pbzrace.mjs on the second PC, 20 AI, 4 laps, rx-super; off / 2.6 m / 3.6 m, seed 1
  then 2): put back 23 / 28, 29 / 23, 34 / 22 a race - half to nine tenths of them at lap
  1100-1300 m (20 / 11, 14 / 15, 26 / 17), the corner after the gravel hairpin whose cause is the
  held drift (fix 2); AI off the road a median 32.9 / 26.9, 36.9 / 23.6, 28.4 / 21.4 s a race; 20 of
  20 AI finished every race; the tool's own driver
  (no put-back) stuck on the gravel in every race, as before. So the line margin alone does not cut
  the field's put-backs; the lone AI's excursions it does (above). PROOF: switch off, simhash SAME
  (13 runs, and a drive run on Pembreezy RX), worldhash --highway 20 SAME (the PC, the base round98
  against the fix).
  FIX 2 (?driftbrake) PASSED 11-29 (owner 11-29: "2. Yes" to "Does driftbrake pass?"), the default
  (TODO-DONE, PASSED 11-29 (second batch)). FIX 1 (?pbzline) REPLACED 11-29 by ?looseline (the owner:
  "an ai rule not a track specific rule"), its switch and Level.looseLineMargin deleted; ?looseline
  PASSED 11-29, the default (TODO-DONE, PASSED 11-29 (seventh batch)).
- DEMOLITION DERBY (owner 11-10: "Demolition derby levels classic tarmac circle - and we can reuse
  stock car tracks ect for that too"): a classic tarmac circle arena, and a derby mode on the stock
  car tracks (Stock Car, Grass Track, Old Wobbly). Questions when we come to it (the AI ramming, how
  a car is out, the winner).

### 3c. CHAMPIONSHIPS (plan agreed 11-09: "F1 / Gt / Maybe btcc not dtm", "Sst it is then", "Dakar
ok", "Wrc ok", "we forgot rally cross", "your suggested working order for this is fine")

Names agreed with the owner before they ship (the register: NOTES.md ONE PARODY PER REAL NAME).
1. F1 / GT / BTCC: every planned track is built and passed (F1: Sillystone, Moanaco, Spa-
   Frankenchumps, Monzarella, Snoozuka, Yass Marina; GT: the Nerdburgring Nordschlep, Le Manky,
   Spa, Bathworst, the Dieatona road course; BTCC: the UK venues we have - no new tracks). Open:
   the championships themselves; DUBAI (Dubious Autodrome) a possible extra.
2. WRC: one famous stage per rally remade from the map data as the venues are (Col de Turini,
   Ouninpohja, Sardinia, Safari, Acropolis; Sweaty Lamb is Wales).
3. DAKAR: open desert, checkpoint gates, other racers, Deaf Valley's terrain; short stages (3-6
   min). NO EXTRA HAZARDS (owner 11-09: "jsut what's there terrain cactus other racers ect rocks
   surfaces ect is dangerous enough"); a missed checkpoint a time penalty. NAVIGATION DECIDED (owner
   11-10): a MAP in the pause menu - pixel art, like a real map but not exact, looking like a BOOK
   (its surface in our terrain look), unclear as a real one: NO "you are here", only landmarks and
   rock features; a procedural stage's map from the SAME SEED as the stage. And a small pixel-art
   COMPASS on screen for those events. ("ask any questions when we come to do it".)
4. SST (Stadium Super Trucks): "keep it simple 5-10 tracks and a couple different trucks with
   different specs"; street circuits, our circuits and stadiums, with jump ramps. PLAN: docs/specs/sst.md
   (12-07). BUILT behind ?sst=1 (world/levels/sst-venues.ts: no joker, measured ramps; in the test list: sst):
   L.A. Lively SST (3 ramps), Nitrous Nook SST (4 ramps + its gap jump), Wobbly Stadium SST (2 ramps), The Bird's Mess SST (3 ramps), Brands Snatch Indy SST (3 ramps).
   TO DO: the owner's answers to the plan's questions, the two new street layouts (Long Beech, Adelaid),
   the two trucks (a note for J).
5. RALLYCROSS: the RX tracks and cars we have (Knobhill RX, Slidden Hill; the Fjord Fiester RX) plus
   the new tracks above. The event HEAD-TO-HEADBUTT (the ROC format): 1v1 heats (best of three, a
   knockout bracket) AND a 4-car race round the whole path - the heats and the bracket a game mode
   to agree with the owner first, after the police (owner 11-11).
6. DEMOLITION DERBY (above).
CARS: talk to the owner once the tracks are done (trucks, a Dakar car / truck).

### 3d. The older open plans (in this order)

The owner's orders as agreed: 10-25 "Then (owner to order): ... sound + settings G, Story +
upgrades H, new levels (Dieatona), multiplayer I"; 11-03 "2 the UPGRADE SYSTEM with the agreed
garage (below); 3 SOUND (ask about every sound first); 4 STORY". The 10-24 order: "9 G sound /
settings -> 10 H upgrades with Story mode -> 11 I multiplayer (spike earlier, to keep the sim
ready for it)".

G. SOUND + SETTINGS (M): pause menu SOUND sub-menu (car, environment, radio channel, menu: each a
volume + mute); a SETTINGS screen off the main menu with the same and the GENERAL DIFFICULTY;
TEST MODE's difficulty applies to that event only; the main difficulty (settings) is for Story.
BANNERS (owner): an option in settings; the difficulty sets its default (on for easy, fewer on
hard, forced OFF on the hardest), changeable without changing difficulty; TEST MODE may change
it for the event. SLAVE FM: the owner's own project on the laptop (read it, NEVER change it);
stream at slaveFM.duckdns.org. SOUNDS: consult the owner on every sound before building it,
and a test to approve - no running ahead.
  AS BUILT: the baked sounds are the only engine sound (PASSED 12-06, NEW ENGINE SOUNDS and ENGINE FAMILIES, TODO-DONE); crash sounds PASSED 12-06 (TODO-DONE). OPEN: other cars (Doppler), weather, sounds for flying car parts (to plan with the owner).
- ANTENNAS + A CB RADIO (owner 11-07: "talk to me about it when it comes to sound"): a few-pixel
  antenna on the cars that have one, a bolt-on CB radio UPGRADE with push-to-talk - discuss then.

H. UPGRADES + GARAGE (XL, with Story mode). Steps 0-3 and 7 PASSED 12-01, the default (owner: "upgrades
with icons, pass. Faults, pass"; the stats for every car, F1 included, and toughness past 10
passed too): THE DESIGN, THE LADDER, the stock levels per car and stat, FAULTS AND COSTS and every
built step's record are in TODO-DONE (PASSED 12-01, UPGRADES AND FAULTS) and docs/specs/upgrades.md.
OPEN STEPS (each its own switch and phone test): 4 the race targets (Saxo VTR -> Saxo Max first);
5 series gates and AI levels (SERIES gate on BODY - a cage minimum 4-6, a weight / spec maximum -
and an ENGINE range; SUSPENSION / DRIVETRAIN loosely if at all; QUALITY never); 6 the road twins of
batches 3-4 (the rally / RX builds their road cars' level targets). Story's prices, BUY and the
repair bill with Story; TRAVEL not built (the agreed garage's item). BODY & AERO and the Story
items: their own entries below.
- [ ] TORN CORNERS DRAW ONLY WHAT STAYED - BUILT 12-06 as ?armsgone (owner 12-06: "Anything that can snap off and is emitted should, a bit like real life, so I guess really it should go down to the frame. Maybe the frame rails can just bend more if in a big impact. But if the wheels just come off, then the frame rails can stay."): a part thrown with the wheel (car.suspOff: strut, wishbone, drive shaft, track rod) is not drawn at that corner, top view (render/carcorners.ts) and underside (render/carunder.ts) alike; a torn wheel with its arms not thrown looks as today; the frame rail is bent by the tearing hit's size (car.tearSize, recorded once in wheelBits): none up to 0.5, rising to BEND_DEG at 1 (options 25 / 40 degrees; the one number is `bendDeg` in render/carcorners.ts). Owner to pick the bend.
- [x] FAIR STONES, TAPE, HAIRPIN CLIMB, FAR GROUND - built 12-07 behind ?stoneclear, DEFAULT since the owner's answer 12-07 (switch deleted); worldhash changed: sweaty-lamb, killder, the set stages, spikes-peak, pembreezyrx.
- [ ] CAR BATCH 8 PART A, FOUR VANS AND A MONSTER TRUCK - BUILT 12-08 (worker J; names PROPOSED, owner to approve; each behind its own switch, src/newcars12.ts, render/newcarlooks12.ts, carbits9.ts, render/carprofile2.ts): ?transporta Volkswagon Transporta T5 2.5 TDI, ?berlingoh Citrone Berlingoh 1.6 HDi, ?vivarro Vaxhaul Vivarro 2.0 CDTi, ?connectt Fjord Transfit Connectt 1.8 TDCi (ROAD / Van, in the UK traffic at EST shares of the vans' pool), ?monsta Gravedigga Monsta Truck (OFF-ROAD / Monster truck: 9.4 L, 1,119 kW, 4,536 kg, 66 in tyres). Part B, the cargo system, is a plan only: docs/specs/cargo.md.
- [ ] CAR BATCH 10, PADDING THE THIN CLASSES - BUILT 12-08 (worker J; names PROPOSED, owner to approve; each behind its own switch, src/newcars13.ts, render/newcarlooks13.ts, carbits10.ts): (the Folksvagon Beetel 1200 was culled 12-09) ?uno Fyat Uno 1.1, ?cleo12 Renolt Cleo 1.2 RN, ?pandah Fyat Pandah 4x4, ?aygoh Toyoter Aygoh 1.0 (Hatch up to 1.2 L), ?mikra13 Nissun Mikra 1.3 K11, ?fiestah Fjord Fiestah 1.25 Zetec (Hatch 1.3-1.4 L), ?fokuss Fjord Fokuss 1.6 Zetec (Hatch 1.5-1.6 L), ?crex Honder CRX 1.6 VTi (Sports 1.5-1.6 L), ?pulsah Nissun Pulsah GTi-Arr (Hatch over 2.0 L, a Group A rally base). Traffic: EST licensed counts off the generic FWD hatch.
- [ ] CAR BATCH 11, THE THIN ROAD CLASSES - BUILT 12-08 (worker J; names PROPOSED, owner to approve; each behind its own switch, src/newcars14.ts, render/newcarlooks14.ts, carbits11.ts): ?break306 Pugoat 306 Break 1.6 (Estate 1.5-1.6 L), ?passatt Folksvagon Passatt Variant 2.0 20v and ?mondayoest Fjord Mondayo Estate 2.0 (Estate 2.0 L), ?rs4 Ordi Arr-Ess4 Avant (Estate over 2.0 L), ?eleven Lotuss Too-Eleven and ?monno Bak Monno (Lightweight), ?diabolo Lamburghini Diabolo VT and ?f355 Freeari F355 Berlinetta (Supercar), ?challenga Doge Challenga R/T 383 (Muscle), ?eks5 BMV Eks5 3.0d (SUV over 2.0 L). The batch 10 Pulsar's and Pandah's inputs were fixed from sources (real ratios, final drive, tyres, size).
- [ ] F1 TEAMS: WIDER SPREAD OF UPGRADE LEVELS (owner 12-08: "can the cars upgrade levels vary a bit more across the teams"). Today's stock levels are only 8-9 (carlevels.ts) and the pace spread is +-2 % power, +-1.2 % grip. A per-team level table and a matching pace spread are PROPOSED to the owner; waiting on their OK before building.
- [ ] UPGRADES + PROGRESSION: every car from base spec up (BRIEF.md's 10-pip system; the mods seam
  exists, every multiplier 1.0); limited by SERIES ELIGIBILITY (over-upgrade and the car no longer
  qualifies); mods shown with the stats ("Engine v2: top speed +10 mph"). Not started.
- RACE CONVERSIONS AND SERIES ENTRY (owner 11-16): a road car is upgraded INCREMENTALLY, through the
  normal upgrade levels (nothing new), towards its one-make race version: the road Renolt Cleo RS
  200 (Clio III 200 Cup) towards the Cleo Cup race car (switched to the Clio III Cup to pair); the
  road Citrone Saxo towards SAXMAX spec. Story entry rule, owner: "you can't enter Sax Max
  Championship in story mode until you've upgraded your car ... max out bodywork ... because that
  would cover strength and weight". So BODY must cover weight (a stripped, lighter shell) as well
  as strength - today's plan has Body as damage and puncture chance only: confirm when H is built.
  ROAD CARS ARE STOCK (owner 11-16): every road car is its real base standard spec. A championship
  sets its own limits (the series baseline, caps, weight limits); the player upgrades up to them,
  and if over a limit must downgrade, or buy another car - the player juggles it. Upgrades and
  downgrades both exist.
  AI CARS VARY TOO (owner 11-16): each AI car's upgrade level is spread between the series'
  bottom and top limits, like driver skill, so the field has variety.
- THE REPAIR BILL (owner 11-16): after a Story race, back in the garage, the bill pops up, part by
  part (what is missing or broken, a price each), and the player pays it or goes into DEBT.
- THE AGREED GARAGE (owner 11-03, mockup "RAC3R Menu Redesign"; the menu look is done): the
  upgradeable parts' level bars head the sections they apply to (Engine, Drivetrain, Suspension,
  Body, Quality); tap a stat -> its upgrade screen (levels, now vs that level, gains, price);
  TOUGHNESS (Body, per car from its real build, measured from a 50 km/h wall hit); TRAVEL (a
  suspension travel limit: bottoming out, clearance in mud - world/belly.ts); UNITS one game-wide
  setting (a KM/H / MPH chip). TEST garage TRY vs STORY garage BUY; test wear never reaches story;
  paint costs in story.
- With it: COLOURED SPRINGS AND DAMPERS with the suspension upgrade (owner 11-07; the strut a wheel
  throws in its brand colours, render/carparts.ts flatStrut); the Naffcar extras (active AIR
  BRAKES / cowl flaps, aero parts as upgrades; roadmap G).
- BODY & AERO (owner 11-30, liked from their upgrades art, owner-art/upgrades): BODY upgrades also
  improve AERO - downforce and drag (Cd) - alongside weight and toughness. To plan with the owner
  (how much per level, which cars, the look on the car: splitters, wings) before building.

STORY (Story mode with its garage, money, BUY & FIT, "buy what you last tested" with tick / untick):
- STORY PLAN (owner 11-22, the ladder - later order to discuss as we get there). Currency: £. START
  MONEY BY THE DIFFICULTY picked ONCE at the start of Story (owner 11-22): Mobile game £3,000, Game £2,200,
  Realish £1,600, Real but you're rich £1,200, Real £900; the difficulty LOCKED for that Story save; your first car a low-statted banger. A crash or RESET in a licence event fails it: a free
  restart (a fee only the first time).
  THE DRIVING LICENCE IS THE GAME'S FIRST EVENT (owner 11-22): semi-realistic, BLENDED WITH THE
  WALKTHROUGH that pops up (it teaches the controls); TEST MODE LOCKED until you have the driving licence.
  1. DRIVING LICENCE: 4 events in a car park (drive round the parked and moving cars without a crash;
     pull up in a space; reverse park; pull out, round again and out onto a road) in the school car,
     teaching every control; run as a mini championship (all 4 for the trophy, the licence).
  2. SOLO HIGHWAY RUNS unlock: pick 5-10 km and the traffic density, survive; more money the quicker,
     always some - THE MONEY FLOOR, always available.
  3. ADVANCED DRIVING LICENCE: 3-4 events (night, wet, handbrake turns ...), a mini championship.
     OPTIONAL (owner 11-30), as in real life: not needed to race - hard-mode skilled-driver training
     for whoever wants it.
  4. ARDS RACE LICENCE: one clean lap under a fair time (the AI average x ~1.15 in a fixed hire car) on one
     of ~5 UK circuits.
  5. GRASS TRACK + SMALL ENGLISH HILL CLIMBS (popular ones you can throw a cheap car round and come back
     to in another class / upgraded; coned or small - NOT Pikes Peak yet). TO BUILD before / with Story.
  6. ROAD CARS ON UK CIRCUITS, then up naturally. (Owner 11-22:) several road-car championships open
     at once, by power band (low to high powered road cars) - the order is open, but at first you can
     only afford a car / the money for one; the 40 new cars must give a good spread for this.
  STREET RACES (the highway, story speak): ALWAYS available, not pushed. Randomised: field size, a class
  you own, the drivers' skill - scaling with your Story progress. An entry fee by Story progression; the
  pot: 20 cars - the winner most, the next 3 most of the rest, a little to 5th; 10 cars - top 3; 5 cars -
  winner takes all. Police: fines rising with the wanted level and crimes, speed cameras too; BUSTED 3
  TIMES IN ONE STREET RACE = the car impounded, a release fee.
  RESTART CAREER (owner 11-22): a RESTART STORY option for when you run out of money. Licences once
  earned are KEPT whatever difficulty they were earned on: a restart (or a fresh career after them)
  skips past the licences to "about to buy your first car" with that difficulty's start money; the
  difficulty can be CHANGED at a restart (otherwise locked per save).
  REPLAYS: Story events stay replayable as another way to earn, always IN SPEC (the event's class /
  spec limits - no fast car in a slow race).
  (Owner 11-22:) a restart keeps ONLY the licences you have finished; all other trophies, money,
  cars and upgrades are lost. A replay pays HALF the first win, but never less than enough to cover
  basic damage plus a little bonus; street races and solo highway runs pay as normal.
  BUYING CARS (owner 11-22): the start money buys a few cars, more on easier difficulties. A FAKE
  MARKETPLACE of used-car adverts: randomised cars, each priced at random within its range by its
  CONDITION; each advert in our menu style - the car's image, its stats and upgrades listed below - and
  a TEST DRIVE button that opens a solo endless-highway run in it.
  SAVES: a SAVE CODE (copy out / paste back) - "still unsure", to discuss more; Safari wipes site data
  unvisited for 7 days.
- SPIKES PEAK (round 2, the rework, its own track type, the 5 km course, its stones, rocks,
  marks and drop looks) PASSED 11-29, the default (TODO-DONE, PASSED 11-29); ?hillgrade (the grade
  engine, the endless road's climb) PASSED 11-29, the default (TODO-DONE, PASSED 11-29 (sixth
  batch)). ?climbshade and ?hillnotape PASSED 11-29 too (owner:
  "yes spikes"), the default (TODO-DONE, PASSED 11-29, THE CLIMB'S SHADE AND NO TAPE).
- SHELSLEY SQUALLS (?shelsley): PASSED 11-29, the default under HILL CLIMBS (TODO-DONE, PASSED
  11-29 (seventh batch)). Its road's ends (?climbends) DROPPED 11-30 (TODO-DONE, DROPPED 11-30).
- [ ] STORY MODE: ROOKIE SEASON (grass track, stock car, time trials: hillclimb / runway cones) ->
  ROOKIE 2 (similar events, track variations, harder to win); we pick the events; money / points
  also for NOT finishing top 3; replayable events / championships for more money (finish 5th,
  earn, upgrade, come back and win). Not started (the menu shows Story locked). Outside TEST MODE
  the setup's SEASON slider gives way to the global season then.
- [ ] STORY ECONOMY AND EVENTS (owner 11-30, the design - build with Story, step 5 of the upgrades):
  - IN SPEC: an event takes a car that meets its series' base spec, with a little room to upgrade
    inside the class. A car OVER the limit cannot enter: you downgrade it yourself (SELL the part,
    some money back), or use / buy another car. Not an automatic downgrade.
  - YOUR GARAGE (storage) holds several cars, the same model more than once (e.g. three 205s at
    different levels for different events). Progress mostly means upgrading, not downgrading.
  - THE FIELD LEANS per event: some fields bunch near the top of the allowed spec, some near the
    bottom (a first try at a tough one may cap you at 4th: earn, upgrade, come back and win).
  - PAY DOWN THE PLACES: prize money to the top half (top 10 of 20, top 5 of 10), the most to 1st,
    falling steadily ("that kind of flow makes sense"). SPONSORS from the in-game brands (SPUM,
    KUM, GOOD YEAH, CREEM ...) offer their own amounts by event and placing; one may pay more at an
    event where it has more advertising. Where the money comes from depends on the event.
  - ENTRY FEE the first time you enter an event (replays as agreed 11-22).
  - OPEN, NOT LINEAR: several things to do at once; buy a dearer car and start higher, come back
    richer to upgrade for weaker championships. LOCKED BY MONEY (and driver skill): no F1 at once
    because you cannot afford it.
  - BUYING CARS: the MARKETPLACE as a very basic, eBay-like flow, SWIPED like a dating app: pixel
    cars with their stats shown like the garage page, a BUY page. Upgraded versions of the portal as
    you progress. Its name: FLOGGER (owner 11-30; eBay-like, "flogging" your car).
  - NEW OR USED (owner 12-01: "new prices too, depending on how a player buys the car; both options
    will be possible in story"): BUYING NEW from a dealer at the car's new price, or USED (FLOGGER,
    a random condition and spec within a range). Each car's used value and new price (the year's
    and today's money): docs/specs/car-values.md. Recorded only; not built.
  - THE BUYING RULES (owner 12-02): NEW is generally dearer than used; a car can be bought NEW only
    if it is still manufactured (today's list price) - out-of-production cars are used-only;
    classics carry their real appreciated value (car-values.md's used / classic figures), so a
    classic can cost more than it did new. Which cars are still on sale new: car-values.md "Still
    on sale new". Recorded only; not built.
  - SEVERAL PLACES TO BUY CARS (owner 12-01: "a few places you can buy vehicles, like motorsport
    community selling forums in real life, and dealerships etc."): a DEALERSHIP (new cars, the new
    price), FLOGGER (general used, swiped), a MOTORSPORT CLASSIFIEDS forum (race-prepped / upgraded
    cars at their spec, with the sellers' write-ups), and maybe an AUCTION - each in the game's
    parody naming. Recorded only; not built.
  - THE PLACES' NAMES (owner 12-02): BRAND DEALERS - FJORD MAIN STEALER, VAXHAUL CENTRE, PUGOAT
    SHOWROOM, CITRONE STEALERSHIP; DEALER GROUPS - ARNOLD CLUNK, EVENS HALFSHORE, MOTOR POINTLESS,
    SCAR GIANT; MARKETPLACES - FLOGGER (the swipe app), PISSTONHEADS, PINKCAR, RACECARS INDIRECT,
    CAR & CLAPPED, AUTO TRAITOR, FACEPLANT MARKETPLACE, SCUMTREE; CHEAPER DEALERS - ARTHUR DALLY
    MOTORS, HONEST RON'S CAR SALES, DODGY DAVE'S DISCOUNT MOTORS, CASH 4 CLUNKERS, PINCH; RESALE -
    COPOUT (salvage), BODGE CAR AUCTIONS, WE BUY ANY BANGER. Recorded only; not built.
  - WHO SELLS WHAT, AND RACE CARS (owner 12-07; built WITH story mode, not before): the general
    marketplaces (FLOGGER, SCUMTREE, FACEPLANT MARKETPLACE: eBay / Gumtree-like) sell normal road
    cars and the odd tired race car; the PISSTONHEADS-like ones (PISSTONHEADS, RACECARS INDIRECT,
    PINKCAR, CAR & CLAPPED) are mostly race cars - a few of each place; the dealerships sell better
    road cars. Some race classes are entered only with a bought race car: race cars are ALWAYS
    listed but unaffordable until later in the story; their condition and spec vary (a bit beaten
    up, nearly good, mostly just below or at their stock upgrade levels, sometimes ABOVE stock - and
    then expensive). Recorded only; not built.
  - AUCTIONS (owner 12-02): run simply in the background once you list a car - a reserve price, or
    no reserve; chance decides whether it sells and how far over the reserve. Recorded only.
  - EACH PLACE ITS OWN FLAVOUR (owner 12-02), spread and balanced: some lie a bit about condition
    or spec, some are pricey but honest, some now and then turn up a gem, some sell only high
    quality at a premium - a nice variety to pick from. Recorded only.
  - FIELD TOUGHNESS: NOT shown before entry. Set MOSTLY BY THE DIFFICULTY picked; a SLIGHT tilt by
    Story progress steps (a little easier early, a little harder later - only a little).
  - THE LEAN IS RANDOM EACH TIME, as the AI fields are now (cars, levels, grid differ; a restart
    re-deals too): every race feels a little different. Nothing extra to build.
  - PAY TO THE TOP HALF is for events; STREET RACES keep their own agreed pot (11-22).
  - BRANCHING AFTER THE DRIVING LICENCE (owner 11-30, revises the 11-22 ladder's order): hill climbs,
    street races and lower-spec events open straight after it; RACE events need the ARDS licence
    first; without ARDS also PARKING CHALLENGES and DRIFT EVENTS. A choice of which direction to push
    first; everything must be completed eventually.
  - CLASSES BY THE CURRENT SPEC (owner 12-01, with the classes' pass: "for classes, keep things like
    touring car or certain race classes available for when in Story mode you upgrade a car to that
    level; it can then class as that, and in the other classes it fits in potentially"): a car's
    class comes from its CURRENT spec (its levels), not only its stock row, and a car may fit more
    than one class. Recorded only; not built.
  - CAR NOT IN SPEC (owner 12-01): a Story race refuses a car outside its spec and says so: CAR NOT
    IN SPEC! Every event card shows its spec clearly, so you can pick the right car before entering.
    No presets: a car changes only by your own upgrades ("cars don't magically change").
  - UPGRADE PRICES (owner 12-01, docs/specs/upgrades.md "Prices"; shown in TEST by ?upgradeprice):
    Story charges them; a part can be SOLD for less than it cost; the REPAIR BILL reuses the same
    car tiers (a cheaper car is cheaper to fix).
- [ ] BRIEF.md open questions before the economy: rivals vs ghosts, the broke-player floor, fuel /
  damage persistence, what a pip is worth in lap seconds.

I. MULTIPLAYER (XL): possible on the web now - WebRTC works in Safari and inside an iPhone app
wrapper, so it is built once. Needs a small signalling server (room codes) and a relay for strict
networks; one phone hosts the race (best connection, measured in the lobby), the others send
inputs and get the cars back. A SPIKE (two phones on the tunnel) before committing.
- Owner (10-24): "Multiplayer: no rush; talk it through in detail when we get there."
- Owner (11-22): "Multiplayer is still a desire but only after we iron out most issues and keep
  the FPS constant at 60" - so it comes after the finished product (below), gated on a steady 60 fps.
- A player too far behind is LEFT BEHIND (the endless road would grow past memory): a hard limit by
  time or distance; the place at that limit is the result (first out of a 10-car race = 10th).
- The other players' cars are drawn through the same off-view cull as the AI's (render/screen.ts
  forEachDrawnCar; CARCULL), or a full online grid loses it. Every phone must build the same world:
  worldhash (tools/worldhash.mjs) is the check that the build is identical.

### 3e. Small open items

- THE TYRE CHECK'S WHEELSPIN BANDS (tools/tyrecheck.mjs test 3; widened twice in batch 1, +4 then
  +8 C - foreman 11-23: never again; a car that fails it is reported with its numbers). WHAT THEY
  MEAN, MEASURED (tools/scratch/_spinslip.mjs): 8 s full throttle from rest on wet tarmac, the
  driven tyres warm ~0.25-0.3 C a metre of slip they scrub. Under +1.5 C: no spin (the Yawris,
  Pollo 0 m; the Fiester 2.8 m). Under +8 C, A LITTLE spin, the driven tyres only the warmer: the
  Pugoat 106 17.6 m (+4.9 C), Coarsa 20.3 m (+5.7), Ibiza 28.0 m (+7.3). Over +8 C (~30 m, ~4 s
  over 3 m/s), A REAL SPIN, the driven tyres 5 C+ over the rest: the Saxo VTR 30.6 m (+8.4), Astra
  36.1 m (+8.8), Qashqai 41.9 m (+11.5), Golf 67.7 m (+17.3). The line sits between the Ibiza and
  the Saxo VTR. Better later: judge by the slip scrubbed (the tool's numbers), not the heat.
- FOR THE AI REWORK / TUNE (owner 11-16: "still looks like on tarmac Pembreezy too many drivers
  come off the track - maybe this should be saved for the ai rework / tune as they seem to go off
  to regularly / pile up on first corner"; "that the same on dongington ect"): the AI on
  Pembreezy's tarmac, Dongington and other circuits leave the track too often and pile up at the
  first corner. PARKED HERE TOO (owner: "Yes they should wait too"): the Pembreezy RX fixes are
  the default now - ?driftbrake (no held drift over the speed plan) and ?looseline (the loose
  line by skill on every level, which replaced ?pbzline), PASSED 11-29. Not fixed now: measure
  it with the AI tools (seeded, tools/scratch/_seedrandom.mjs) as the first case of the AI tune.
- FARTMOOR (owner 11-08): a highway theme - a super country lane with crossroads and traffic.
- THE WOODEN-FENCE CENTRAL RESERVATION (11-09 NEXT on the varied reservation): the varied
  reservation passed 11-09 (git 3195055; the dual carriageway has wood 15 %, highway/presets.ts) -
  check with the owner whether anything is left, else close it.
- BRANDS SNATCH: kerbs on the closed GP loop (11-07: "Not yet").
- THE NORDSCHLEP and LE MANKY in full (both passed 11-10 as SIMPLE first builds): the pit lanes,
  roads, buildings and stands; the Nurburgring GP circuit; the Bugatti circuit.
- DRIVER NAMES (K16): every AI racer a name (parody puns, the NOTES rule) with the number on the
  scoreboard / results; the player sets their own in settings with safeguarding (no swearing, slurs
  or racism; a filter that catches spaced / leetspeak spellings). Proposal / mockup first. S-M.
- THE STUDIO NAME in the credits (menu/credits.ts says "made by G"): a parody pun, to be picked; a
  line there for anything else the game takes.
- MILITARY TRAILERS: FUEL LEAKS / EXPLOSIONS (owner 12-08 idea, "discuss at the time, later"): a chance
  of fuel leaking from a crashed military load, or an explosion. Not now; talk it through first.
- CARS IN THE WEATHER (Q9 ideas, approved 10-24): mud and dust building up on the car body; a wet
  sheen on cars in rain.
  OWNER 12-08: getting wet (puddles, fords, rain) washes dirt and dust off; a recently wet car
  picks up dust and dirt faster. Build it as a light overlay on the car sprite, never a rebuild of
  it (the car must never vanish). Not built yet; plan to the owner first.
- TECH DEBT: objcheck fails on main (Killder: 6 of 1118 objects at rest move at load);
  JokerRule.estCost is read but never set (an unfinished car's joker always costs 5 s); thick mud
  road stretches keep their white edge lines (road.ts strokeRibbonEdge omits dirt / mud / grass, not
  thick mud); two Surface types (cars.ts, world/types.ts) and the renderer's / HUD's car shapes
  narrower than the traffic's (loop.ts casts) - one car type; carstats a little stale (a re-measure
  moved 6 numbers by 0.1 after 11-03); KNOWN BUGS (tools/runall.mjs KNOWN): racecheck, an RX race
  with two jokers - case C stuck on lap 3, no +30 s penalty.

- NEXT AI REWORK (owner 11-22, on SPIKES PEAK): "AI seem to really struggle staying on the road on the
  hairpins / don't brake appropriately" - the hill climb's tight hairpins (R 5-15 m) at real grades; for the
  next AI rework, not now.

- OWNER 11-23 MORNING DECISIONS: batch 2 names approved; the GC8 Impreza DROPPED (the Subaroo WRZ is
  the Impreza - one car, many specs) and ADDED instead: the Ford Sierra RS Cosworth, the Peugeot 205 GTi,
  the Renault 5 GT Turbo (12 cars; parody names to approve); the M3 E46 its own car; rare classics at
  their real traffic share. Fuel: real rates, the 1-lap start margin kept. TURBO LAG approved (behind a
  switch). PERF: global fixes only - the AI deciding 30 times a second first, then other global wins (no
  device cap, no cheap far-away AI). RESETS (all tracks): only ever back onto track already driven this
  lap (?resetdriven, Worker C; PASSED 11-29). Nitrous Nook: banking and joker as built. Hill climbs: smooth corners;
  SPIKES PEAK's patches round one corner blended into one, no rim; Shelsley: woods across the map, the
  road running on past the start and finish. NEXT AI REWORK, plan first: too slow through sharp corners,
  braking / steering on straights at nothing, overshooting sharp hairpins; the beached cars at Ste
  Devote; the SUVs' incidents. BUILT (Worker A, approved plan E -> A+B -> C -> D -> F/G -> H): E
  ?beached (PASSED 11-29, owner: "Beach ai pass", the default); A ?aispeed (the plan's tight-corner
  factor 2 m, not 6), C ?aiexit (the throttle
  within the grip circle on the exit) and D ?aipedals (one foot): PASSED 11-29 (owner: "Ai seem good
  yes"), the default. aifieldcheck (8 circuits x hatch / F1
  x 3 seeds, Realish): A+C laps median 1.0 % quicker (9 of 16 quicker, 5 slower), incidents 486 ->
  497 (car-to-car hits 82 -> 55, spins 102 -> 86, put-backs 40 -> 64), off-road +9 %. DROPPED,
  measured worse: 0.95 of the cornering grip (incidents 641), B - 0.85 of the braking grip
  (incidents 961), the downforce counted in the plan (the F1 at Thruston 0 -> 61 put-backs). The
  early braking was the plan's 0.70 braking curve followed exactly (no other trigger); D next:
  the pedals hunt (alone: brake / throttle both pressed ~10 % of the time, ~70 flips a minute).
  F ?aisight PASSED 12-01, the default (owner: "cleared those problems, approved it, pass it";
  TODO-DONE, PASSED 12-01, AI SIGHT).
  THE DONINGTON FOLLOW-UPS (owner 12-01; the ?aisight report at Dongington): ?hairpinfollow PASSED 12-02, the default (TODO-DONE,
  PASSED 12-02). ?liftfirst PASSED 12-02, the default 12-05
  (TODO-DONE, PASSED 12-02, LIFT FIRST).
  THE HIGHWAY'S ROLLING START (?rollspeed): SUPERSEDED by ?rollgrid's flying start, passed 12-05
  (TODO-DONE, PASSED 12-05, THE ROLLING GRID HELD AS ONE).

## 4. IDEAS / PARKED (one line each; the full wording is in TODO-DONE.md)

- Judder: Safari's held frames - "ignore judder, it's ok atm"; before itch a screen recording.
- itch.io: build #2201136 (10-24); push only when the owner says; the page pictures ready, unloaded.
- The lean drawing plan (paused 10-17) and fixed zoom steps (only for the lean path).
- The minimap simplified, if ever needed (owner offered; no need measured).
- Outside TEST MODE the setup's SEASON slider gives way to the global season (with Story mode).
- STORMS + LIGHTNING (K19): flashes, darker sky, gusts; thunder later (sounds: ask). Cost first.
- HEAT SHIMMER (K20): a faint wobble over hot tarmac; measure the phone's cost first.
- LOOSE-GROUND SIDE GRIP (K14): a berm against the sidewall on gravel / sand - to discuss.
- SPARKS ON BARE RIMS by the wheel's own spin (a wheel spinning on its rim).
- MORE VEHICLES (e.g. an M3 as its own car).
- Tyre marks adding grip on the racing line; mud carried onto tarmac - not built, ASK if wanted.
- The highway AI's dodging (owner: "let's leave it for now"; "ai don't dodge properly").
- Weak drivers over-driving on purpose (felt grip, R4 part 2) - on hold, owner to discuss.
- WATCH: an AI F1 field spins more since the real aero (its braking without ABS) - when it comes up.
- WATCH: the menu race on the highway sat still once (cars at 0 km/h) - not reproduced.
- WATCH: markjump (a rim mark after a reset, 11-04) - "unless I see it again".
- WATCH (found 11-15, section 2 THE MENU RACE'S NaN): a NaN car state once in menucheck (11-04).

## 5. QUESTIONS FOR THE OWNER

- ANSWERED 11-15: CROUGHED RX'S JOKER - none (owner: "no joker if it's not there in real life");
  the hand-laid loop removed, the level passed (TODO-DONE).
- CROUGHED RX'S START (worker 11-15): no source found says where Croft's rallycross grid stood.
  Built: the grid on the circuit's Main Straight (the start lane), the line where it meets the lap
  north of the pits, the first corner Clervaux (a 2016 report: "spun into the gravel at the first
  corner" - Clervaux's trap). RECOMMENDED: keep it.
- CROUGHED RX'S BIG SCREEN (worker 11-15): no screen prop exists (existing props only): a board
  labelled LIVE stands in by the start. RECOMMENDED: a big-screen prop (new art) if you want one.
- ANSWERED 11-14: Deaf Valley's exit names KEPT ("There ok for Death Valley"); the countryside
  highway levels: names in the same style if they lack them ("I think it has them tho already") -
  check, make them only where missing. CHECKED (foreman): the countryside list exists, with four
  plain real towns; owner "Pun them": GHOULE, SKUNKTHORPE, BRIGGADOON, HOWDY-DEN behind
  `?exitpuns=1` (highway/extras.ts SLIP_NAMES); PASSED 11-15, the default.
- ANSWERED 11-14: Dongington Park's catch fence in front of the Hollywood grandstand KEPT (owner:
  "Keep dongerton catch fence"); its test-list reminder removed.
- ANSWERED 11-14: GitHub tidied (owner: "The 108 only"): the 109 branches whose every change is in
  main deleted; kept: experiment/hudtext and 14 old versions / October experiments (worker/091,
  093, 119, 224; foreman/birdsmess, dongington-venue, moanaco-venue, police, police2, portals,
  snotterton-venue, stadiumtyres, thruston-venue, wobbly-venue).
- ANSWERED 11-14: the black wire / rope fence replaced on the old levels too ("Replace it there
  too"; "Oh is that not already done"). CHECKED (foreman): it IS already done - no level builds a
  'fence' barrier any more (all 63 levels and the stages built and counted: 0). Closed.
- PARKED 11-15 (owner: no siren "until we do all sound" - "With sound" meant WITH THE SOUND
  PASS, misread as a go): off the test link and the test list; the code stays behind `?siren=1`,
  off, for the sound pass. Was: a police SIREN. BUILT 11-15 behind `?siren=1` (FIX.siren; env
  SIREN=1), to approve: a police car chasing - its light bar flashing (`car.blues`) - sounds; a
  cruising or waiting one (and an angry driver) is silent. Synthesised as the engine is
  (`audiosiren.ts`, no files): the UK two-tone, 600 / 800 Hz, ~0.6 s each (the wail and the yelp
  are one constant, `SIREN_TONE`). The nearest 2 chasers heard at most (`game/sirens.ts`); level by
  distance (half at 30 m, silent past 260 m), duller far off, panned left / right; no Doppler
  (the engine has none). Through the master gain (SOUND slider, MUTE); silent on the menu, at
  pause, behind the loading screen and a walkthrough, at the chase's end, while the page is
  hidden. Visual twins already there: the flashing light bar and the HUD's flashing blue behind
  the stars; nothing visual added. MEASURED (laptop): the live game (tools/scratch/_siren.mjs):
  1-2 voices while chasers are lit, 0 at pause (2 again on RESUME), 0 within 0.5 s of the heat
  clearing, 0 on the MAIN MENU; the siren's frame step 0.009 ms (CPU x1) / 0.035 ms (x4); frame
  work with 3 chasers, off / on: x1 median 9.5 / 8.0 ms, x4 79.1 / 78.7 ms (noise). Its level
  (rendered, tools/scratch/_sirenwav.mjs): at 25 m ~11 dB under the engine at 110 km/h, ~6 dB
  under it passing at ~10 m. Switch off: worldhash, simhash (all runs), renderhash (highway) SAME.
  AT THE SOUND PASS, OWNER TO HEAR: the pattern (two-tone / wail / yelp), its level, Doppler.
