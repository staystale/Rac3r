# RAC3R - open work

Only what still needs looking at: what is on the phone now, what is being built, what is open.
Finished work (passed, defaulted, dropped, superseded, with its measured numbers and the owner's
verdicts) is in `TODO-DONE.md` and git; the owner's rules, decisions and lessons are in `NOTES.md`.

## 0a. OWNER PASSES 12-12 EVENING (phone, link ee1cbae2) - make-standard job TO DO

PASSED: morestones ("small stones seem to pass"), rigpull ("lorries don't seem to pull anymore. Yep, tested"), finishplace ("Finishing all seem to pass"), trafficgone ("probably a pass ... if it passed our tests"), batch 13 cars i20n see3 leeon i30n amggt vantage s720 w190evo2 cinq2 ("There you can go in. As long as they meet our normal requirements"), the levels dakar dakarhint turini turiniclear ouninpohja sardinia safari safariford acropolis sst + ttfeel (listed with them; "Levels, yeah, they all seem to pass"), jingleclear ("finish sounds, that seems to pass"; the matched cheers on every race type after worker Q: "Sounds are good" - no cheer-2 start offset), soundgone ("Crash sound seems to pass"). The finish-sounds consistency work (worker Q) then needs its own switch.
LATER 12-12 (phone, "Pass" on the link jingleclear soundgone strapwear cargomore cargoloose hwlorries longcam pebblefix dakarhills dakar): PASSED strapwear, cargomore, cargoloose, hwlorries, longcam, pebblefix, dakarhills - added to worker S's pass job. The same message: "Lorries still pull left" and "Dakar check points not showing up on compass" - that link had NO rigpull=1 and NO dakarhint=1 (both passed earlier, being made standard by worker S), so both are expected until S merges; recheck after. FAILED: strapwear - "couldn't make cars come out of the back of the car transporter, even with ... 10 plus, 15 plus" traffic collisions. Cause (to verify): loadHit reads the heavy trailer's own deltaV, which a 1.3 t car barely moves. OWNER STEER: the strength = what hits the trailer and the damage the trailer takes, not how quick it stops; no extra processing. CONFIRMED + FIXED (worker R, merged 5a013e06): a 1425 kg hatch at 10/20/30/50 km/h closing moved the rig 0.24/0.48/0.71/1.19 m/s (band from 2.25) and damage.ts hit() returned before loadHit (DMG_FLOOR, SCRAPE_DV); now strength = max(trailer dv, contact impulse (contact.ts jolt) / STRIKE_REF_KG 1400), loadStruck in all three hit() paths. Hatch knocks until the first car frees (median): 15 km/h 5, 20 km/h 2, 30 km/h 1; car taps 6 km/h no wear, 8 km/h wear 0.62 no free; a 2 t van at 8 km/h frees 4 pieces in 20 taps, an 11 t bus frees at 4 km/h (no mass cap - owner to judge). Walls unchanged. simhash/worldhash off SAME. Straight arms (diagnosed): torn-wheel stubs get only a hub offset, no mid-arm kink (cars.ts drawLostWheel / carunder.ts gone ? 0); thrown pieces under tear 0.25 round to 0 kink; lorry hits tear at 0.06-0.18. ?stubkink MERGED 7837dce1 (worker R): torn-wheel stubs get the mid-arm kink armKinkPx(dmg) x widePx/2 upright (heavy x1.5), plain on the rolled underside; thrown pieces 1 px floor. Shots: upright van/hatch kink barely changes (the stub sits in a dark well), the rolled bus shows a clear kinked V; the Scanyah's corner is hidden under the cab. Owner to judge on the phone.
WORKERS K (feltgrip), P (aitrailers), Q (finishsame) were stopped (by the user or the app) at this message; owner: keep them going. K, Q and P RESUMED (Q done and merged).

## 0. OWNER REPORTS 12-12 (diagnosing, workers A/B/C; no fix yet)

- [ ] Finish jingle masked (report j0oedw: both jingles started, under the 10 s cheer and the full race). OWNER 12-12: cheer plays at the flag, STOPS when the results screen comes up, only the jingle plays, jingles slightly louder (+3 dB), the player's results row flashes in time with the jingle. MERGED 02f8ff09 (worker E) ?jingleclear: stopSfx (STARTED list, cap 32; shared src/audiofade.ts fadeAndStop) fades the cheer 0.4 s at the results, setMenuRace(true), jingle +3 dB (-4 to -1), doRestart puts the bus back; onsets table (tools/jinglebeats.mjs) pulses the YOU row. The table opens ~2.5 s after the podium, so the pulse is mostly missed: PHONE TEST 12-12 (report wmvtom: flag+cheer 176.587 s, finish-last 178.201 s): cheer only ~1.6 s before the old stop, the owner did not hear it; the jingle came at the PODIUM, the owner wants it at the RESULTS TABLE, with the YOU row flashing there (not the podium). MERGED 0e896684 (worker E follow-up): podium plays nothing new (the cheer runs on); the table opening (showResultsTable -> act.tableShown, once) fades the cheer 0.4 s, race bus 0.32, jingle +3 dB, the YOU cells flash cyan background / dark text on each onset; flag +6 dB (FLAG_BOOST_DB). Natural autopilot finish: flag and cheer start at the line. The extra 0.32 glide events were audiocrowdwind.ts GLIDE_S 0.15 (not the bus). OWNER PHONE TEST 12-12 (Dakar, report kurebm): "the finish win fanfare was perfect" but NO CHEER heard at the finish - the report shows flag + cheer (variant 3, cheer-5) asked at 392.173 s, jingle at 406.299 s. DIAGNOSED (worker L, real Chromium, output tap): the cheer-5 buffer was there and played its full 8 s at the same level as without the switches (effective -11.7 dB; oval cheer-4 -10.4 dB); no duck, bus, follow, flush or stop touched it before the table (14 s later). Cause most likely MASKING: the flag at +6 dB (?jingleclear) sits 14.6 dB over the stage cheer (8.6 dB without), cheer-5 builds slowly (-28 dB first 0.5 s), and it is only ~3 dB over the Dakar beds. Owner picked +8 dB: STAGE_CHEER_BOOST_DB 8 under ?jingleclear (foreman). OWNER 12-12: "any jingle, volume or cheer at the end of a race ... should be consistent across all races" -> CONSISTENCY PASS MERGED 7b6bfe96 (worker Q): CHEER_MATCH_DB [7.3, 6.2, 8.8, 8] per file (loudest-3 s body: -18.4/-18.8/-22.0/-19.9 dBFS) so every cheer lands at the stage +8 level (body + effective gain -23.6 dBFS on all 12 race types tested, forced finishes); every race type one path (stepFinish, stepResults tableShown, showResultsTable startJingleIfAsked); the highway table now pulses. cheer-2 starts 22 dB under its body (asset not edited; asked). Wavs sent.
- [ ] ?strapwear MERGED 9bf0fab2 (worker J): IMPACT_V0_WEAR 4.5, MAJOR_V0_WEAR 12 m/s; wear-only band from 0.5 of the start (flatbed 8.1-16.2 km/h, curtainsider 21.6-43.2 km/h), WEAR_SHARE_MAX 0.3. Node, 20 seeds: transporter single rear 20 km/h freed 0 -> 0.4 cars, 25 km/h 0.4 -> 0.9; repeated rear 12/13.5/15 km/h first car freed at hit 17/12/10 (off: never in 30); pallet flatbed side 10 x 15 km/h frees 14 of 26 (the dial: WEAR_SHARE_MAX); curtainsider unchanged under 25 km/h; a Thruston lap and taps under 8 km/h: no wear, on = off. simhash/worldhash off SAME. Waiting for the phone test. (was owner 12-12 "B/C": slightly lesser impacts break straps; lighter impacts stack; all loads, "but mostly on car transport" - tune and test on the car transporter first). Today (physics/cargoloose.ts loadHit ~283): a hit under IMPACT_V0 6 m/s (flatbed loads) / MAJOR_V0 16 m/s (curtainsider/box freight) does NOTHING; over it, loosen() wears the strap share*near*HIT_WEAR 0.5 and may free the piece, so only big hits stack. Plan, all loads: IMPACT_V0 6 -> 4.5, MAJOR_V0 16 -> 12; a hit from half the threshold up wears the nearest pieces' straps in proportion (no free roll), so several medium knocks break a strap and a light bump never does. Flag sound +6 dB (owner chose from the mixes today / +6 / +10) added to worker E's ?jingleclear.
- [ ] ?aitrailers REVIVED (owner 12-12 again: "in a race with a truck and you select a trailer in test mode, the AI will also have trailers and the grid spacing ... logically spaced out to fit, but still even"; first asked 12-08, coded 12-09 on worker/i-aitrailers 349d6321, never proven or merged): MERGED 1609c03c (worker P): grid even (each column 26.34 m apart = rig 17.34 + 9 m, no overlaps in 24 grids), no trailers without the player's; aiReset mends the rig; RIG_TIP_SHARE 0.45 caps the rig's planned grip by the trailer's tip point (rolls 21 -> 3 per 150 s); +6 ms median at CPU x4. BUT AI rigs race badly: Thruston no lap in 120 s (offs 27-71 s, folds 85 deg in 5/12, the R17 bend), oval laps 48-89 s vs 30-39 without trailers; the AI line does not know the trailer's width / pull. Existing bug (player too): a cab roll > 5 rad/s snaps the pin, the contact push reads as a reset and lineUpTrailer rights the trailer. FOLLOW-UP worker U (src/ai rig line / steering / radius-aware corner speed + the pin-snap bug). Not for the phone yet.
- [ ] AI SLOW FOR SNOW / ICE PATCHES (owner 12-12: "still slowed down slightly too much for patches of snow ... maybe slow down a bit, but aggressive braking maybe not appropriate, unless they are doing that for the corner anyway"; felt grip suggested). History: B3 felt grip MEASURED 11-04 not needed (slide / understeer feedback caught x0.7-0.85 unknown grip), ON HOLD; the AI plans by the covers drawn (snow, ice); ?wetrace (passed 11-07) set standing water NOT planned (ai/line.ts lineMu reads the ground under a puddle; 0/30/60/100 % of the loss measured the same -> none). QUEUED: measure first (snow and ice patches on a straight, a braking zone and a corner; speed trace, brake use, laps, offs, spins) at 0/25/50/100 % of the patch's grip loss planned, OWNER 12-12 DESIGN (?feltgrip): the base road surface stays known (option A); PATCHES are not planned in full - a short patch not at all, a SUSTAINED change (a long stretch of snow/ice on the line) predicted a little: ease off a bit before it, keep speed into it, NEVER slam the brakes or crawl (a gentle lift / light braking cap for a surface change; corner braking unchanged); each driver keeps a felt-grip number from its tyres (slip vs force, sooner for skilled drivers) that scales its braking points and corner speeds and recovers. Measure first (straight, braking zone, corner; snow, ice, water, oil; speed traces, brake pressure, laps, offs, spins) on every start / road / mode type; numbers to the owner. BUILT (worker K, worker/feltgrip 5e7425fa, not merged): ai/patchPlan.ts (bareMu = the layer base, damp; patch share 0 to 15 m, 0.5 at 60-250 m, 1.0 at 600 m+; plan never below 1/3... capped at 3x the patch grip), ai/driverFelt.ts (felt grip from slip > 1.6x peak, floor 0.6, 0.08-0.48 s by skill, recovers 0.25/s; vPlan x sqrt). Thruston means (snow/ice/oil/mud) lap loss off -> on: straight 10 m 0.81 -> 0.08 s, brake 10 m 0.93 -> 0.03, corner 10 m 1.82 -> 0.84, corner 60 m 4.52 -> 2.77 (offs 0 -> 0.8 s/run); 10 m ice on a straight 43 -> 21 m/s before, 43 -> 37 after. The owner's gentle lift cap MEASURED worse (corner 60 offs 12-19/run) - dropped, to tell the owner. aifieldsuite 48 races: neutral. Gaps closed (worker K, 120 s x 3 seeds, real game): the Dakar 5 km/h car was a staggered-start wait (felt grip 1); the base road is never a patch (Dakar/Sardinia grip = planned grip); snow runs on: 5-15 km/h faster, less time under 10 km/h, felt grip active (min 0.6, mean 0.94-0.97) - the plan reads lying snow at ~97-100 % of tarmac (runs under 250 m: 0.5 cap / 3x factor the dials if the AI is too fast in snow). Sardinia start stagger differs between runs (noise; no lap logging there). MERGED bc144094. Waiting for the phone test.
- [ ] OWNER PHONE 12-12 21:22 (session 3uyup6, highway, link with strapwear on, the strap fix in): (1) a CONTAINER that came off goes UNDER the flatbed once the flatbed has rolled onto its side (picture); (2) a loose container SPINS when a car hits it - too light; (3) transporter cars still hard to knock off: "happened once but I couldn't reproduce it - check it's working as intended; if so that's ok, it shouldn't happen too easily". BUILDING (worker T, worker/containers): live highway knock log on the rig (every trailer contact: closing speed, impulse strength, wear, frees) vs worker R's at-rest table; the loose container vs the rolled flatbed (collision / z) and its mass and inertia against a car.
- [ ] Car sounds on removal. OWNER 12-12 changes to the plan: on RESET nothing is cut, a crash/train/animal sound stays at its spot and its volume follows the distance from the player now (dips as you move away); on RESTART every sound playing is flushed (thunder, train, animals, crowd too); a removed AI/traffic/police/cargo car's crash sounds stop; parked traffic engine skip and fuel loop on restart: yes. MERGED fd894ae0 (worker H) ?soundgone: crash voices / bits grains / train / animal sfx follow the live distance (own crashes only after a reset: noteCarReset); restartNow (also a launch from the menu) flushes every sfx but menu-* clicks, crash voices, grains, scrape, leaks, AI engines and squeal, sirens, fuel, over 0.04 s; a crash voice whose owner cars (the struck/striking car + any live car within 6 m) are all gone stops; aiengines skips parked slots (not reproduced in the browser: code read); resetPitStop ends the fuel and clears its timeline. Node logs: reset 60 m own crash 1.243 -> 0.683 within 0.1 s, not stopped; AI field replaced: stopped by +50 ms; restart: thunder + 8 crash nodes stopped; real pit stop restart: fuel loop 0 by +50 ms. simhash on/off SAME. OWNER PHONE TEST 12-12 (answers to the 5 checks): 2 restart flush yes, 3 fuel yes, 4 train/animal fade with distance yes, 5 a crash the player was in carries on yes; 1 CHANGED: "probably just fade out quick" - the player's own crash voices now fade over RESET_FADE_S 0.25 s at a reset (foreman, measured: 1.243 -> 0 by +200 ms). Waiting for the phone test of that. DIAGNOSED (worker C, worker/sounddiag, browser node logs): crash/glass/roll layers and the bits grains (audiocrash.ts playOne, scatterBits) carry no car and play on in full after reset/restart/AI removal (heavy 3.8 s); tyre/liquid one-shots the same (audioliquid.ts SHOTS). Engines, AI squeal, scrape, leaks, siren already fade 0.3-0.65 s after the car leaves the lists. Bugs: a traffic slot parked by clearAround keeps its old car idling 0.6-1.5 s (game/aiengines.ts:46 passes slot.parked as "idles", never skips it); restart mid-refuel leaves the fuel loop running (pitstop.ts resetPitStop). PLAN (asked, ?soundgone): crash/liquid voices record their owner cars (CrashEvent.cars from game/crashsounds.ts, LiquidEvent.car); stopCarSounds/stopCarLiquid fade a voice whose owners are all gone over 0.03 s with the existing fadeOut/fadeShot; called at doReset/restartNow/selectCar/enterMenu, and a per-frame live-car set in stepCrashSounds covers AI, traffic, police, cargo (no call per removal path); aiengines skips parked slots; resetPitStop ends the fuel sound. Not cut: jingles, menu, flag, cheer, weather, a crash whose other car stays.

## 1. UNDER TEST (on the phone now)

- [ ] ?rigpull - BUILT 12-12 (worker H, worker/h-rigcrown; owner 12-12 option A): the endless highway's crown halved, 0.03 to 0.015 (src/highway.ts CROWN_LOW: ONE camber shared by every road type of createHighway - motorway, the inters, Deaf Valley, Stockholm and the rest; the rally stages and Spikes Peak keep theirs), and the trailer body takes the slope force its own ground puts on it (physics/trailer.ts stepBody adds trailer.slopeLat and slopeYaw, set by the same world/wear.ts applySlopeForces the cars use; it ignored them before, so a trailer amplified the cab's drift about 1.4x). Zero-steer drift measured in the NOTES. Waiting for the phone test.
- [ ] ?bowwave - REWORKED 12-09 (worker H, worker/h-bowwave): the V spray kept (start clamped to the real nose), plus ONE thin bow ripple ahead of the nose (render/bowwave.ts) that carries on ahead when the car slows below the wave's speed; side spray and wheel ripples unchanged. Not merged until the owner approves the picture.
- [ ] ?hwlorries - BUILT 12-08 (worker I, worker/i-hwlorries): articulated lorries (the Scanyah or the Volvoh, a real trailer by a rough real-world mix: curtainsider 39, box 15, flatbed 15, tanker 10, timber 5, transporter 5, military 1) in the highway traffic: 5% of new vehicles on motorway, interstate and dual, 3% walled, 1% single-lane and canyon roads; inside lane, 90 km/h, a lane change only to overtake, game/rigstep.ts shared with the player. The trailer choices beyond the curtainsider need ?cargomore; loose cargo follows ?cargoloose. Waiting for the phone test.
- [ ] ?trafficgone - BUILT 12-08 (worker I, worker/i-traffic): the highway traffic's stuck or badly damaged cars are deleted out of view only (stopped 10 s, or wrecked and stopped 3 s in the lanes), a slightly damaged car that runs off is left alone; no fade (nothing is removed in view). Waiting for the phone test.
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

- [ ] BEFORE STORY MODE - UPGRADE PATHS AND EVENT RULES (owner 12-07: "when we're done with the cars and we think we're getting close to starting story mode ... check that upgraded cars, road cars, there's enough that you can pick ... 5 at least, that you could upgrade and fit most of the race classes. So story mode can work. You can buy cars and upgrade and bring your car up to a few different race specs, or buy a new car and do the same ... make sure that when we do story mode and have races and events in there, that it's clear what a car requires for it. Before entering, and it won't let you race if you don't have a suitable car selected, i.e. in your garage chosen."): (1) a coverage tool: for every race class, the road cars whose upgrade ladder (carlevels / series gates) can reach it - at least 5 road cars per race class where real life allows; report the gaps and pad them in car batches; (2) story events show their car requirement (class / spec / gates) BEFORE entry, and entry is refused with the reason unless the garage's chosen car qualifies. Thin rally and RX classes are expected to fill this way (road cars upgraded), not by more race cars. ELIGIBILITY BY REALISM (owner 12-07, "let's just be logical"): (a) purpose-built-only classes - F1 and single-seaters, NASCAR, prototypes, SST - only with that class's own car (bought on the race-car marketplaces); (b) touring cars - a race touring car, OR a top-tier road car of the right type that meets the class requirements once upgraded; (c) off-road / trophy truck - a trophy truck, OR a maxed real 4x4 or pickup (Hilux, Land Rover-like), never a hatchback; (d) rally and rallycross - a maxed road car of the right type may enter, but a bought rally / RX car (then upgraded) is the better route; (e) never across types: a Peugeot 106 can never enter trophy trucks however upgraded, no road car in F1 or NASCAR. Each class lists the TYPES it accepts and the spec gates; the garage shows OUT OF CLASS with the reason.
- [ ] STORY MODE - OWNER ANSWERS 12-08 (the Story plan page, artifact 3kcpcQke6JeUk4JBDR5P54): saves = a copy/paste save code; championships 3-5 rounds; the clock stays constant real time (as now); missed seasonal events = majors seasonal, others any time; debt = a loan with interest sized by rep, short on repayment -> random cars taken as collateral + rep loss, no cars -> forced restart with an explanation; F1/top classes = a seat by rep or buying the car, whichever comes first; no travel fee (entry paid once, first time, unless Story restarts); tyre wear carries over, fixed in the Story garage for a fee; the end = complete every event, rep kept as the accolade. HUB = garage as the hub in a pixel-art scene: the car parked outside your house/garage (later by your trailer), menu on the left like the main menu; tap the car = zoom in and the garage around it (owned cars only), back = zoom out; tap the exit (a joker arrow) = the car drives out by single-lane country roads onto an endless highway while you pick an event, then takes the next exit and small winding roads to the event gates; later a lorry carries the race car; AI-driven following the taps; the house improves with rep; only finishing last costs rep (100). Licences beyond driving + ARDS: suggested to drop (rep gates instead), awaiting OK. Story vibe: suggested light career (a rival, short in-scene lines, no cutscenes), awaiting OK.
- [ ] OWNER 12-08 NIGHT ANSWERS: the Autograss Special and the Grass track class are CULLED (worker/g2-cull); the kei three cull is HELD - remind the owner on 12-09 (culling all three leaves the Smurt Roadstar alone in Sports up to 1.2 L); RESET keeps worn tyres (no change); the car transporter gets no car over the cab and no tilted deck, only the loose-cargo fixes as asked; the five SST tracks pass; WRC and Dakar tests on 12-09.
- [ ] STORY MODE - THE RIVAL (owner 12-08): never a person or face, only a car: fully blacked out, and no other car anywhere (test, road, AI, traffic, Story) is ever that black (paint palettes must exclude it). Appears at random in Story: in the hub drive between places and in highway races; drives up close, a speech bubble with its jeer, then speeds off very fast and drives perfectly. LICENCES (owner 12-08 "Ok"): only the driving licence and the ARDS race licence; rep gates the rest.
- [ ] STORY MODE - REPUTATION (owner 12-08 idea, plan stage): a rep number that only builds, from race results by position and damage, street and solo events (a highway run pays a little money, mostly rep), not getting caught. Low rep early: car dealers and others look down on you ("you can't afford this", dressed like trash). Rep can lock events and higher racing tiers ("not good enough / the field is full") and unlock them later; together with money it is the gate, used only where needed. Finishing story mode = completing (not winning) every event; the rep at that moment is kept as an accolade, and rep can still climb after. The game must still work with low rep (no dead ends). Keep it not too gimmicky. Fold into the Story plan page.
- [ ] STORY MODE - SEASONAL EVENTS (owner 12-07 idea): some events only run in their real season on the UK game clock (e.g. Pikes Peak in June, Monte Carlo / Turini in January, Safari in its slot, ice and snow events in winter), using the local-season climates (world/clock.ts climateOf). The calendar shows when each comes round. Not now: with story mode.

- [ ] WRC STAGE 1: COL DE TURINI (3c item 2) - BUILT 12-06 as ?turini: the Route de Turini (D 2566) Moulinet -> the col, traced from OSM + EU-DEM at half scale (tools/turinitrace.mjs -> world/levels/venues/turini.ts; world/levels/turini.ts, turinidress.ts; docs/specs/wrc-turini.md): ~6 km, 21 hairpins, 390 m of climb, drops, firs, rock cut, a village, crowds; snow and ice from the weather (Level.snowy), a night start (Level.hour 20.5). Awaits the owner's questions (docs/specs/wrc-turini.md), then the next WRC stage.

- [ ] THE DAKAR LEVEL (3c item 3) - FIRST PLAYABLE BUILT 12-06 as ?dakar (owner asleep: every assumption is in docs/specs/dakar.md): three seeded open-desert stages (Pairs-Dakkar 1-3: src/dakar.ts), checkpoint gates as lines of flags (game/gates.ts: a miss = 60 s on the stage), dune fields of sand (the bog), rock fields, villages, wells, Deaf Valley's buttes / hoodoos / arches, no road drawn, a compass in the minimap's corner (hud/compass.ts), a pause-menu MAP of landmarks (menu/dakarmap.ts). Awaits the owner's questions in the morning (docs/specs/dakar.md ASSUMED), then the WRC stages, then SST.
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
- [ ] BENT ARMS (under TORN CORNERS) - BUILT 12-12 as ?bentarms (owner 12-12: "wishbones still seen in crash they should deform or come off"; fix approved "yes"): a closed car's torn wheel whose wishbone was not thrown (hit size under WISHBONE_FROM 0.65) leaves the arms (and a shaft that stayed) BENT ALWAYS bent, never straight out: the share is ARM_MIN_SHARE 0.5 for the smallest tear rising to 1 at WISHBONE_FROM 0.65 (the size from which the wishbone is thrown); the end pulled in by ARM_PULL_SHARE and swept back by ARM_SWEEP_PX at the full bend (render/carcorners.ts armBendShare, drawSnappedCorner; render/carunder.ts for the underside). Thrown arms and wheels still on: unchanged.
- [ ] WRC STAGE 3: SARDINIA - BUILT 12-07 as ?sardinia (docs/specs/wrc-sardinia.md): 4.1 km rough gravel track near Pattada, 6.5 m, real rises only; demo driver 5.05 min. Awaits the owner's answers (which road, name, authored crests).
- [x] FAIR STONES, TAPE, HAIRPIN CLIMB, FAR GROUND - built 12-07 behind ?stoneclear, DEFAULT since the owner's answer 12-07 (switch deleted); worldhash changed: sweaty-lamb, killder, the set stages, spikes-peak, pembreezyrx.
- [ ] WRC STAGE 2: OUNINPOHJA - BUILT 12-07 as ?ouninpohja (docs/specs/wrc-ouninpohja.md): the middle 4 km of Ouninpohjantie, gravel, 3 authored jump crests, forest, spectators, the yellow house. The 4 km cut and the name APPROVED 12-07; jump places still open.
- [ ] PEBBLE FIX (owner 12-12: "yes mostly, a few is ok"; worker I) - BUILT 12-12 behind ?pebblefix: no loose stone inside a solid prop on any level (world/morestones.ts moveStonesOffSolids in finishLevel: moved to the nearest free spot, else dropped), and Spikes Peak's and Turini's pebbles that lay on the road are laid at its edge, a few kept on straights 500 m apart (world/levels/spikesdress.ts pebbleSpot). Measured: NOTES 'PEBBLE FIX'. Waits for the owner's phone test (testlist 'pebblefix').
- [ ] SMALL STONES ON OFF-ROAD GROUND (owner 12-12; worker I) - BUILT 12-12 behind ?morestones: stages (every stage-*, gen-*, sweaty-lamb, killder) and the three Dakar stages that carry fewer than 0.6 x 150 loose stones a km get stones to 150 a km (world/morestones.ts, in finishLevel), the highway gets a patch of 6-13 on a verge about every 1.2 km, past the guard rail (highway/vergestones.ts); none on circuits, ovals, rallycross, hill climbs, test grounds. Measured: NOTES 'MORE STONES'. Waits for the owner's phone test (testlist 'morestones').
- [ ] DAKAR HILLS AND PITS (owner 12-12; worker I) - BUILT 12-12 behind ?dakarhills: 1.6 steep hills (2-6 m over 10-25 m radius) and 2.6 deep pits (1-3 m over 4-12 m) a km of route, held to a 0.6 slope, clear of the route, gates, villages, wells, landmarks, start, finish and the dune shortcut (src/dakarhills.ts). Waits for the owner's phone test (testlist 'dakarhills').
- [ ] DAKAR V3 (12-08): the ground field, junk and stones, reset onto the own trail, red X map, large dunes and holes - built; awaits the owner.
- [ ] DAKAR V2 - BUILT 12-07 (?dakar=1, docs/specs/dakar.md v2): owner's feedback done (subtle you-marker, gate poles, ?dakarhint=1 option, varied terrain, ground look). Awaits the owner's answers: steeper tables? gates readable from further than 20 m (camera change)? keep hidden pits shading-only? Stage times with 3 AI at the demo pace 4.1 / 3.2 / 4.4 min (x1.25 for a person).
- [ ] CAR BATCH 8 PART A, FOUR VANS AND A MONSTER TRUCK - BUILT 12-08 (worker J; names PROPOSED, owner to approve; each behind its own switch, src/newcars12.ts, render/newcarlooks12.ts, carbits9.ts, render/carprofile2.ts): ?transporta Volkswagon Transporta T5 2.5 TDI, ?berlingoh Citrone Berlingoh 1.6 HDi, ?vivarro Vaxhaul Vivarro 2.0 CDTi, ?connectt Fjord Transfit Connectt 1.8 TDCi (ROAD / Van, in the UK traffic at EST shares of the vans' pool), ?monsta Gravedigga Monsta Truck (OFF-ROAD / Monster truck: 9.4 L, 1,119 kW, 4,536 kg, 66 in tyres). Part B, the cargo system, is a plan only: docs/specs/cargo.md.
- [ ] CAR BATCH 10, PADDING THE THIN CLASSES - BUILT 12-08 (worker J; names PROPOSED, owner to approve; each behind its own switch, src/newcars13.ts, render/newcarlooks13.ts, carbits10.ts): (the Folksvagon Beetel 1200 was culled 12-09) ?uno Fyat Uno 1.1, ?cleo12 Renolt Cleo 1.2 RN, ?pandah Fyat Pandah 4x4, ?aygoh Toyoter Aygoh 1.0 (Hatch up to 1.2 L), ?mikra13 Nissun Mikra 1.3 K11, ?fiestah Fjord Fiestah 1.25 Zetec (Hatch 1.3-1.4 L), ?fokuss Fjord Fokuss 1.6 Zetec (Hatch 1.5-1.6 L), ?crex Honder CRX 1.6 VTi (Sports 1.5-1.6 L), ?pulsah Nissun Pulsah GTi-Arr (Hatch over 2.0 L, a Group A rally base). Traffic: EST licensed counts off the generic FWD hatch.
- [ ] CAR BATCH 11, THE THIN ROAD CLASSES - BUILT 12-08 (worker J; names PROPOSED, owner to approve; each behind its own switch, src/newcars14.ts, render/newcarlooks14.ts, carbits11.ts): ?break306 Pugoat 306 Break 1.6 (Estate 1.5-1.6 L), ?passatt Folksvagon Passatt Variant 2.0 20v and ?mondayoest Fjord Mondayo Estate 2.0 (Estate 2.0 L), ?rs4 Ordi Arr-Ess4 Avant (Estate over 2.0 L), ?eleven Lotuss Too-Eleven and ?monno Bak Monno (Lightweight), ?diabolo Lamburghini Diabolo VT and ?f355 Freeari F355 Berlinetta (Supercar), ?challenga Doge Challenga R/T 383 (Muscle), ?eks5 BMV Eks5 3.0d (SUV over 2.0 L). The batch 10 Pulsar's and Pandah's inputs were fixed from sources (real ratios, final drive, tyres, size).
- [ ] F1 TEAMS: WIDER SPREAD OF UPGRADE LEVELS (owner 12-08: "can the cars upgrade levels vary a bit more across the teams"). Today's stock levels are only 8-9 (carlevels.ts) and the pace spread is +-2 % power, +-1.2 % grip. A per-team level table and a matching pace spread are PROPOSED to the owner; waiting on their OK before building.
- [ ] TROPHY TRUCK FROM REAL NUMBERS (worker G2, 12-08, ?ttfeel): the trophy truck's weight, yaw and rear stiffness from its sources, so a quick turn at speed no longer swings its tail; awaits the owner's test (testlist 'ttfeel').
- [ ] LONG-VEHICLE CAMERA (12-08, ?longcam): built, measured on the lab/circuit/highway; waits for the owner's phone test (trailer swing, reverse bias, buses).
- [ ] RESET / RESTART PUT THE LOAD BACK (12-08, ?cargoloose): built; real-flow proof waits for the browser hold (tools/scratch/_resetload.mjs). Other per-vehicle start states: see the report.
- [ ] ?finishplace - BUILT 12-12 (foreman; owner: "the win fanfare should play at this screen after a race" - the agreed set D jingles, game/moresounds.ts finishJingleOf): flow.myPlace was set only by a lapped race (the crossing order, before penalties) and the highway; a stage never set it, so no jingle played after a stage. endRace now sets it from the results table (tools/scratch/_finishplace.mjs: stage P12/16 -> low, P1 -> 1st, P16 -> last, P4/8 -> mid; off: none). Waiting for the phone test.
- [ ] CARGODECK (12-09, ?cargoloose): per-piece straps, deck slide, one at a time, chain knocks, roll exits, pieces drawn one by one; written and checked in node only (tools/scratch/_deckcheck.mjs); needs the real-flow strips (brake, rear hit, roll for the transporter; logs), frame time and the look of the flatbed pieces against the old baked loads. Step B (a container and boxes rolling like cars) only after the owner has seen the strips.
- [ ] CAR TRANSPORTER, OWNER PHONE TEST 12-10 (worker J, branch worker/j-cargodeck; fixes built, wait for the owner's phone test, link with ?cargomore=1&cargoloose=1): (2) and (3) FIXED: a rolled or tipping trailer draws its cars (each as a rolled body of its own, render/deckcars.ts over render/rollbody.ts) and they leave from where drawn, to the side the trailer lies on (physics/cargodeck.ts rowOf; the side was read from the unwrapped roll angle and the sign was applied twice); what slid across a deck is put back when the trailer stands again; a car (or loose piece) leaving a rolling trailer now keeps its roll angle and rate, heading, yaw rate and the speed of its spot (no jump, no side knock, no jitter; tools/scratch/_releasedump.mjs). (4): the test link lacked ?cargoroll (the lying flatbed was the plain box; cargoroll is the default now). A transporter's cars now leave mid-roll with the roll's turn, the rear exit's forward knock is gone, a rolling trailer stays unhitched (12-12, worker J, branch worker/j-cargo2). The flatbed's pallets are now 26 stacks of 2 that split (12-12, branch worker/j-pallets; waits for the owner's phone test). (1) DECIDED 12-12, built: a car whose strap is BROKEN rolls on its own wheels along the deck (cars.ts ROLLING_RESISTANCE 0.015 g instead of the 0.3 g crate friction; physics/cargodeck.ts accelerate), so pulling away, a climb or braking moves it, one per lane off the rear; a car with its strap held never moves; the freeing thresholds are unchanged (tools/scratch/_deckgame.mjs scenes p, bf, cf). Before that, OPEN (1), owner's decision: with the agreed physics a car can leave only over the rear (a rear hit that changes the trailer's speed by about 5 m/s or more, with the straps freed by a change of 6 m/s or more) or off a rolled trailer; braking only slides them forward to the headboard and no climb or pull-away reaches the deck friction (0.3 g). Measured: tools/scratch/_deckgame.mjs. Left: the owner's phone test, a roll test with traffic for frame time.
- [ ] CAR BATCH 13, NINE CARS - BUILT 12-12 (worker K, owner route C; names APPROVED 12-12 (owner: "Batch 13 names ok"), cars still under test; each behind its own switch, src/newcars18.ts, newcars19.ts, roadrows13.ts, render/newcarlooks17.ts, carbits14.ts, tools/scratch/_cars13data.mjs + _addcars13.mjs): PAIRS (the Flabia's pattern: the road car in the roster, its Rally2 row reached by levels into rally / 4WD turbo, buildClassAt proof tools/scratch/_pairproof13.mjs): ?i20n Hiyundai i20 N <-> i20 N Rally2 (Hatch 2.0 L), ?see3 Citrone See3 1.2 <-> See3 Rally2 (Hatch up to 1.2 L); PLAIN ROAD CARS: ?leeon Seat Leeon 2.0 TSI and ?i30n Hiyundai i30 N Fastback (Hatch over 2.0 L), ?amggt Mershady-AMG GT S, ?vantage Aston Martyr Vantage and ?s720 MacLaren 720S (Supercar; the 720S at 374 kW/t is over the class's 289 top: kept in it, no class made), ?w190evo2 Mershady 190E 2.5-16 Evo II (Saloon over 2.0 L), ?cinq2 Renolt Cinq Turbo 2 (Hatch 2.0 L). Every road car in the UK traffic at its licensed share while its switch is on (DVLA via howrareismycar / rarityradar; the Cinq Turbo 2's 20 and the 190E's 47 are ESTs). Not built (owner 12-12): Fjord RS200 (in the roster), Renolt Cleo V (another Clio), Subaroo 22B (another Impreza). Their GT3 / BTCC versions are a later, separately approved job (no series gate exists: plan docs/specs/batch13-plan.md section 3.4). Real figures cited in the row comments and tools/lib/realfigures.mjs, EST marked. MEASURED (tools/carstats.mjs, with the real figure): Leeon 249 km/h / 5.4 s (250 / 5.9), i30 N 251 / 6.0 (250 / 6.1), AMG GT S 310 / 3.8 (310 / 3.8), Vantage 320 / 3.7 (314 / 3.6), 720S 336 / 3.2 (341 / 2.9), 190E 253 / 6.6 (250 / 7.1), Cinq Turbo 2 202 / 7.2 (200-203 / 6.9-7.7), i20 N 234 / 6.6 (229 / 6.7), See3 187 / 9.4 (193 / 9.4); the rally builds at the rally levels: i20 N 195 km/h / 3.5 s 4WD, See3 192 / 3.2 4WD (Flabia 185 / 3.1). Open for the owner: the 720S 0-100 is 10 % slower than its 2.9 (its grip 1.65 is already the 100-0 of 30 m); the Vantage's 8-speed ratios are shortened (the ZF 4.696 first gave 4.4 s); the i20 N Rally2 power conflict (216 kW, ultimatecarpage and the Hyundai PDF's 300 hp).
- [ ] CARGO COMES LOOSE (12-08; owner: loads able to come out, be collidable, cause issues, break with aggressive driving; worker J; ?cargoloose): trailer.load = strap health, pieces (pallets 8 / pipes 6 / logs 12 / crates 10 / container 1 / the curtainsider's and box's freight / the loaded transporter's 6 cars), damage; ?dev=1 line; triggers: a hit's speed change (flatbed loads from 6 m/s, curtain and box freight only from 16), a roll's impacts, strap wear from really rough driving (landing over 4 m/s, a corner over 0.7 g for 2 s, rough ground at 12 m/s and over; normal laps on 3 circuits wear zero). Released pieces are loose objects (world/loadthrow.ts): pallet and crate and box break as before, new kinds pipe, log, container (render/loadlooks.ts); the puncture chances by kind; the highway cull takes them by road distance; parts cap 48; the trailer gets lighter and lower and draws bare when empty. The transporter's cars are real traffic road cars, driverless: a traffic wreck slot on the highway (ai/trafficDrop.ts), else game.traffic.wrecks (cap 8, 300 m behind on a highway); the same body step as the traffic's wrecks (ai/trafficPhys.ts stepTrafficBody). Not built: loading cars or a ramp (maybe Story). REAL-FLOW FIX (12-08 phone test, worker J, j-cargoreal): a rig's roll takes the trailer with the cab's and calls no hitRoll on it, so the roll trigger never fired in real play (loads existed, strap stayed 1, nothing came off); the trailer's state is read now (physics/cargoloose.ts readState): rolling, side or roof breaks the straps and 92% of the pieces go over the next 1.5 s (a container 65%), a heavy load (10 t or more) leaning past 65% of its balance angle for 0.5 s snaps them first. The loaded transporter carries six real roster cars in one line a deck (physics/loadcars.ts, drawn by render/deckcars.ts with their own sprites, painted on the rolled side, dropped as the same cars), on a real open frame (render/cargolooks.ts).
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
