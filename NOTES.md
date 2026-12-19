# RAC3R - working notes

The standing notes for whoever works on RAC3R: the owner's rules, decisions, measured lessons and the
routine. Read after `CLAUDE.md` and before `TODO.md`. Keep every entry short and current: edit an entry
in place, replace it when it changes, delete it when it no longer holds. This is not a log: history is
in git, open work in `TODO.md`. Write a handover document only when the owner asks for one.

## Owner rules

- MAPPED OBJECTS OUTSIDE THE FLOOR ARE NOT PLACED (owner 12-08, Pembreezy RX tyre wall: "C looks good"): cones.ts resetCones drops any loose object standing outside the world's floor; the loose objects' floor is the world's, nothing widens it.

- AI HANDBRAKE TURNS (`?aihandbrake`, owner 12-15: "the handbrake is an essential tool"; worker DO; docs/specs/ai-tuning.md step 7, ENGINE.md "THE HANDBRAKE TURN"): the AI already had an R < 25 fixed pull; ON, a bend the grip holds under 9.5 m/s (turn over 100 deg, grippy ground) is taken at 1.6 x that speed with a straight-line brake, a skill-timed pull ended by the yaw rate the bend needs, then countersteer and throttle. MEASURED on the PC suite (23 cases, seeds 1+2, d0-4): only corsica and turini-2 change (turini-2 176.7 -> 172.9 s, off road 10.5 -> 5.5 s; corsica dry 151.6 -> 149.2, rain 162.1 -> 161.0; the pulled bends 8-10 % faster; worse: corsica rain hits 18 -> 22, put-backs 7 -> 9, one d0 roll on turini-2); all circuits, fafe, sardinia, estonia, dakar, nook, killder identical. The plan boost WITHOUT the pull is better still (turini-2 171.9 s, off road 3.2, no d0 incidents): the plan is too cautious at R < 10, the pull adds nothing over it - foreman to decide. worldhash and simhash SAME with it off.

- CONES AT THE KERB EDGE (`?conekerb`, owner 12-15, Bowling Alley: "cones are getting caught on the edge of curbs"): the loose objects' edge was the FLOOR edge (cones/coneStep.ts clamped x, y to FX0..FX1, FY0..FY1), and the floor kerb (a KERB_W 3.5 m hump INSIDE the floor edge, world/wear.ts groundAt) ends there, so every cone flung at the edge at 10 m/s or more stopped exactly on the kerb's outer edge: 36 of 60 knocks in the Alley, 108 of 180 over Alley, Castle Cum, Monza and Sillystone (every level has the same edge). A circuit's own CORNER kerbs (curvedKerbs) are ground only and never stopped a loose object; MEASURED 90 knocks across 6 kerbs a circuit at 3-25 m/s, angles -30/0/30: cones cross them and stop by friction alone (the few stops near a kerb edge are the slide's arithmetic, not a catch). On, the edge is the run-off FENCE like the cars' (obstacles.ts fenceClamp: RUNOFF_W 42 m past the floor edge less the object's radius, a 0.35 bounce): 0 of 180 pinned. Mapped objects outside the floor still are not placed (the rule above).

- TERRAIN SHADING (owner 12-08: "it should look like this image, with shade and highlights for the different textures and terrain, even if it's on the road or off the road"): the stepped height-and-slope shading on tarmac and terrain IS the wanted textured look. Do not flatten it, remove its height term or call it a fault.

- TRACKS AND STADIUMS (11-10): "save tracks and stadiums for the worker to build and you to approve -
  and then let me approve" - the venue helper builds them, the foreman reviews (photos, numbers,
  CI) and merges behind a switch, then the owner passes it.

- EVERY NEW TRACK, STANDARD STEPS (owner 11-13: "remember not to make them too stiff n boring and
  remember to do a props pass ect and check for barrier issues - these should become standard parts
  of this process"): (1) a natural, unique line - mixed corners, no boxy squares (X Gayms' loose
  re-lay is the bar); (2) a PROPS PASS - the venue dressed like the stadiums and X Gayms (paddock,
  fans, flags, litter, its own look), propcheck clean; (3) a BARRIER CHECK - barriercheck,
  venueaudit (fold-backs, free ends, sealing), portal mouths; all in the first hand-over, not later.
- NO JOKER WHERE THE REAL COURSE HAS NONE (owner 11-15: "no joker if it's not there in real life"):
  a rallycross level gets a joker only where the real one ran one (Croughed RX: none, as Croft).
- TRACK SCALE (owner 11-13: "make sure it fits with how we've done other tracks I know some are half
  but smaller tracks are bigger"): a road circuit at 1/2 scale (VenueSpec share 0.5); a short course
  (rallycross, stadium, about 1 km real) at full size (share 1), as the ROC stadiums and X Gayms.

- Discuss before anything non-trivial: find the root cause, propose the fix with a size (S / M / L, a
  total for a plan), wait for a yes. No chains of experiments without telling the owner.
- One step at a time, then pause for the owner's phone verdict. Give tap-able links.
- The plain test link is the approved game. Anything new goes behind a `?switch` for a phone test
  first, even when the owner asked for it. On the owner's OK it becomes the default the same day
  and the OLD PATH IS DELETED (no `=0` kept), its testlist entry is deleted and the verdict noted
  in `TODO.md`.
- NO DUPLICATE VEHICLES (owner 11-11: "no duplicate vehicle versions if we can help it",
  "upgrades should dictate that"): a car is in the roster once; a variant (a police / pursuit
  spec, a race version) is the same car with upgrades (the planned upgrade system) or a livery,
  never a second roster entry with tweaked stats. The police cars are traffic cars in a livery.
- 60 FPS EVERYWHERE (owner 11-12: "it wants to run 60 frames or above everywhere, on every level,
  the whole time"): only a weak phone may drop below 60, never our code. Measure a new level's or
  feature's frame time at its real car count before handing it over.
- PERFORMANCE FIXES ARE GLOBAL (owner 11-12: "it should be global, ideally", "make it even levels
  where we don't need it" when it is the same and causes no problems): a speed-up goes in the
  shared system and runs on every level, never a per-level patch to redo later.
- ONE SYSTEM FOR EVERYTHING (owner, 10-18: "we don't need old systems and new systems getting
  crossed up"): never two ways of doing one job (the car pictures' own daytime beam met the night
  layer at dusk). Before building, check nothing already does it; extend that instead.
- Links to the owner: the plain link plus only the switch under test, `&report=1` for a measured run.
  For a judder question ask for two runs back to back, with and without the switch, same level.
- When the owner reports something that looks wrong, fix it; do not spend effort proving whose fault
  it was. If asked to "fix it or undo it" and the cause is not found, undo.
- Bring mockups before building new UI or a new look (the car mockup: `tools/scratch/carmock.html`).
- Sounds: ask the owner about each sound before building it, then a test to approve (10-24).
- FAIR STONES, TAPE, HAIRPIN CLIMB AND FAR GROUND ARE THE DEFAULT (owner 12-07: "probably a good idea, not normally an issue, only on stages that use tape ... rally stages, rallycross, hill stages, maybe super trucks"): the ?stoneclear switch is deleted; the rules apply wherever the code runs (levels with tape or loose stones: the generated rally stages, the rallycross levels, Spikes Peak, Shelsley's far ground, the WRC stages). worldhash changed exactly: sweaty-lamb, killder, the eight set stages and the generator's, spikes-peak, pembreezyrx; no circuit or the highway. Ouninpohja: the 4 km cut and the name "Ouninpoohja" APPROVED (owner 12-07); Turini: the owner tests it more before the cut and name are decided.
- Bare trees (passed 12-08): leafy trees go bare in WINTER only (render/trees.ts isBare); firs and scrub keep leaves, so a winter stage shows bare and green trees together on purpose. The bare tree is a trunk with forking limbs.
- THE FORD SOUND (passed 12-08, owner: "sounds probably B4"): played live in render/watersound.ts, not as a file - the ford bed (audiowaterbed.ts, crawl-5 at +3 dB) swelling x0.75 to x1.25 over the first 1.5 s in the water and settling to x1 by 3 s; the wheels' entry splashes; from 0.15 s of two wheels in (a wheel that leaves the liquid is held 0.25 s: a tyre wipes the water it rolls through, so on a real ford the wheel flags flicker frame to frame), a 'fordrun' splash (the puddle recordings 6-10 % lower, 4-8 dB under the entry, scaled by speed and wheels in) every 0.5 s +-25 %; a 'fordexit' splash (puddle-2, -3 dB) as the last wheel leaves a ford waded for at least 0.4 s. tools/watersoundcheck.mjs measures the times against the droplets.
- Water splash (PASSED 12-08, no switch; was ?watersplash): render/watersplash.ts adds ripple rings, sideways droplets and a bow wave for wheels in standing liquid (a puddle or oil, per wheel, speed-scaled; slow = bow only), into the same puff pool; the ground's own spray is not touched (a liquid wheel's wet spray is replaced). Colour: puddleWater by the ground under it, oil dark; ice under = no splash. RIPPLES STAY ON THE WATER AND NOTHING POPS (12-08, owner: ripples outside the water, and trails that vanish or pop): a ripple ring is made only if its whole final size (centre, corners and edge middles, groundAt) is on the same liquid, its growth cut until it fits, else none; a bow puff's last place likewise. Every water puff (ring, droplet, bow) grows and fades on its own span (Puff.span), smoothly to nothing (fxroom.ts waterAlpha), and a full pool lets a visible one go by fading it out over PUFF_OUT_S - always, with or without ?smokefade2 (retirePuff, up to WATER_SPARE = 800 over the pool's size); non-water puffs are unchanged with ?smokefade2 off. Sounds (12-08, the owner's picks A puddle-1/-2 and C crawl-5): render/watersound.ts - one 'puddle' sfx per wheel entering liquid at spray speed (-12 dB at the slowest, by distance for another car's), the crawl loop under 7 m/s for your car (audiowaterbed.ts), a FORD slot (WATER_BEDS.ford: the crawl loop until the owner picks the splash-b mix). A live ripple or bow puff's ground is re-checked every 3rd pass (centre and four corners at its size now, staggered by its place in the pool: fxroom.ts, watersplash.ts isStillOnLiquid) and one that lost its liquid fades out over PUFF_OUT_S. Fuel and milk spills (surface ids 'fuel', 'milk': marks.ts liquidIdOf) splash like oil, in their cover looks' colours (coverlooks.ts FUEL_LOOK sheen, MILK_LOOK body); the ring rule and G2's splash sound follow through the same wheel data.
- Smoke fade (passed 12-08, no switch; was ?smokefade2): a puff's last 0.25 s fade to nothing and a full pool fades the faintest puff out over 0.2 s (render/fxroom.ts puffAlpha, fadeFaintest); the oldest or an AI's goes only when every puff is already fading. tools/puffcount.mjs counts the pops (goal 0).
- BOW WAVE (?bowwave, 12-09, under test; the owner: keep the spray, only a thin ripple in front, carry on when stopping): render/bowwave.ts - ONE thin ripple (a gentle arc of 9 faint ring-puff dots, puff.alpha 0.4-0.7 by speed) just ahead of the nose while the front wheels are in standing liquid; a wave with its own speed WAVE_MPS = 1.2 m/s: the car at or above it carries it on the nose, below it (braking, stopped in the water) it lets go, travels ahead at 1.2 m/s, widens x2.2 and fades over 1 s, laid only where the ground is still the liquid (isLiquidAt). The V spray (watersplash.ts emitBow) is kept; with the switch its start is clamped to the car's real nose (half its length less lf): the old fixed 0.9 m past the front axle began 0.56 m ahead of the nose at most and up to 2.09 m inside the body over the 178 cars. waterAlpha now honours puff.alpha (unset elsewhere = 1).
- NEGATIVE FRAME TIME KILLS EVERY PUFF (12-09, worker H; a render-only crash guard, no switch): game/pacing.ts step() can return a negative game time (its last branch is shown - before, and 'shown' may be ahead of 'now'; only the first branch clamps; loop.ts:328 is the only caller). render/airflow.ts took Math.sqrt(wallDt) = NaN, so EVERY puff in the pool got NaN velocity, then NaN place, and isGone removed them all the next frame: the whole smoke trail and dust vanished at once. Caught live at wallDt = -0.000152 s on Knobhill (19 AI, 60 s): 94-747 puffs lost in 6 of 14 runs, 0 on the lanes-type OG Lab slide loop. airMove and drawPuffsCheap now use max(0, dt). The counters (render/puffstat.ts: removed by cause, pass not reached, stage throws, negative dt) ride in the ?report=1 post (phonereport.mjs PUFFS line), tools/puffcount.mjs and tools/puffvanish.mjs. The pacer's root is ?clockfix=1 (game/pacing.ts step never below 0; off = unchanged).
- Acropolis (12-08; docs/specs/wrc-acropolis.md): the fifth WRC stage, the Perachora - Megara dirt road above Loutraki traced like Sardinia (tools/acropolistrace.mjs), 6 m gravel, 2.3 km with 184 m of climb, olive trees, boulders and dry-stone walls (render-free: lines of 1.5 m rocks), dressed by wrcdress.ts, no painted lines, hairpin rise flattened.
- FAFE and PANZERPLATTE (12-14; docs/specs/wrc-fafe.md, wrc-panzer.md; the sixth and seventh WRC stages, the first two of the owner's nine rallies): tools/wrcstagetrace.mjs <stage> (the Sardinia trace with the stage as its argument) -> venues/fafe.ts, venues/panzer.ts; ONE builder world/levels/wrcstage.ts (fafe.ts + fafedress.ts, panzer.ts + panzerdress.ts are their specs and scenery). Fafe: OSM way 267322686 east of Fafe, gravel, 4.4 km real / 2.19 km game, plantation trees (pine 40 %), crowds, one AUTHORED 2 m jump crest at road m 370 (ASSUMED: the DEM cannot show the real jump). Panzerplatte: ways 91686060, 299496879, 91682487, the concrete Ringstrasse of the Baumholder range (access=no), 5.14 km real / 2.57 km game, hinkelsteine = solid grey rocks 1.6 m off the road edge. Both sections ASSUMED. MEASURED 12-14 (rally-4x4, 3 AI): Fafe demo 174 s, 0 hits, AI line 164 s; Panzerplatte demo 112 s, 0 hits, AI line 109 s; GRADES over 10 m after flattenHairpinRise: Fafe max 23.2 % (268 m over 15 %, 86 m over 20 %; raw 17.1 %, 96 m over 15 %: the flattening piles the climb onto the two hairpins' legs - over the ~20 % the owner found too steep), Panzerplatte max 11.7 %, none over 15 %. Both behind their switch (the lists and the menu; laplengths.mjs sets them on to store the laps).
- TEST CENTRE MISSIONS 1-2 + THE MISSION ENGINE (12-15, worker CJ, ?tcmissions with ?tcmap; docs/specs/test-centre.md build log, ENGINE.md "THE MISSION ENGINE"): a mission is DATA (missions/types.ts, testcentre.ts: start, goal, rules, hint cards, the paint that shows the goal); one engine (missions/engine.ts) counts the game's own numbers (damage hits, cones knocked, doReset, wheel ground, speed, the lap counter, shareInBox) and ends on the first rule broken or the goal; the END SHEET is the results screen's pane, grid and buttons (menu/missionsheet.ts), NO new HUD banner (the stop box is painted on the road; the hints are guide.ts RULES cards tc1, tc1brake, tc2: first-time walkthrough, pause-menu replay, rulesSeen keys). Reached from TEST GROUNDS > TEST CENTRE > MISSIONS. Gating and the licence stay steps 12-13. MEASURED in the real game (tools/scratch/cj-tcmproof.mjs, scripted driver): mission 1 passes in 13 s (100% in the box, still 1.0 s); crash into the office, RESET, a knocked cone, rolling past the box, each fail with their own reason (the old time limit was removed later the same day: DRIVING TESTS HAVE NO TIME LIMIT, owner; the sheet shows TIME as a plain value, an idle run of 400 s never fails); mission 2 passes a clean lap in 138 s with learner traffic on (0 hits, 0.3 s off the tarmac at most), and fails for RESET, 22 m/s for 2 s, driving onto the grass (1.0 s) and driving into a solid at 12 m/s; RESTART from the sheet 3 times in a row: each passes, JS heap 109.3 / 109.1 / 109.2 / 108.9 MB, cones 38, traffic 8, parked 97, DOM nodes 55 every time (no leaks). Hits count only when the car's speed changes by 0.12 m/s or more (damage.ts SCRAPE_DV), so a feather-light brush is not a contact. worldhash and simhash SAME with the switch off.
- LEARNER TRAFFIC, ROAMING (12-15/16, workers CH then DI, ?tctraffic, docs/specs/tctraffic.md): the Test Centre has TRAFFIC, not racer AI (the AI count does nothing there: game/racercount.ts). The owner's 'TEST CENTRE TRAFFIC' rule (cars roam the whole site at random, park, engine off, wait; any parked car wakes; one parks -> another wakes; never a loop or a race) is built as: a ROAD GRAPH made from the level's own lanes and ring (ai/roadGraph.ts), random LEGS routed over it (a free bay of any lot and kind, or a random road point; ai/roadRoute.ts, trafficRoam.ts), give-way lines at roundabouts and side roads (roadGates.ts), the racers' ONE parking machine through a ParkHost with no ring (driverPark.ts), and a population BALANCE (roamBalance.ts: every parked car, bay cars included, may wake; a park schedules another wake; 4-7 moving at once, as data in Level.learners). The fixed loops are deleted. FOLLOW-UP 12-16 (every road): turning heads at dead ends as level data, goals by least-driven road; 600 s x 2 seeds: 35 and 40 of 43 roads passed (83 / 92 % of road length; chance-sensitive, far corners missed). FIRST MEASURE 600 s x 2 seeds (tools/scratch/di-roam.mjs): roads used 82 / 81 % of the graph, 9 + 9 parks (fwd 8, rev 6, par 4; 0 failed), 12 + 12 wakes, moving at once min 2-3 / mean 5.5-5.8 / max 7, 0 stuck, 0 contacts, give-way holds 0 and 2; browser frames 59.3 fps on vs 59.9 off (median 16.7 ms both). Left: zebra, lights, right-turn conflicts.
- BUSY TEST CENTRE AND SITE MINIMAP (12-16, worker EB; PASSED 12-16 late, default; docs/specs/tctraffic.md section 7): owner: "even with traffic turned up full, not a lot ... also the minimap is not showing the Test Centre roads properly". BUSY: above the slider's middle the roaming traffic's own numbers rise in a line to [10,12] moving at 100 % (ai/roamBusy.ts BUSY_TOP), 120 extra parked cars asleep in free bays at the start (217 parked, 61 % of the 354 bays), wake delays x 0.4, so the site is full from the first second; 50 % and below are byte-identical runs. MEASURED (tools/scratch/eb-busy.mjs, node, 600 s, 2 seeds): the OLD roads jam at about 8 moving (12 moving: 9-12 cars stuck over 60 s, 11-15 put-backs); four busy-only rules (oncoming cars with side room pass, yield by backing off 2.5 s, a queued standing car holds no junction, queue-head put-back after 20 s at a clear node) bring 100 % to 0 cars over 60 s, 3 put-backs, worst still 23-25 s; the roads' capacity is 12-14 moving (above it put-backs 15-40 a run, touches 100-480): going further needs right of way at junctions (not built). 100 % mean moving 10.6 against 8.6. MINIMAP: at a level with Level.learners the window draws the site's roads (every lane thin, the ring thick, from Level.lanes and Level.subtrack, chunked with boxes) and the learner cars as dots; every other level's minimap is untouched (hud/minimapSite.ts; tools/scratch/eb-mapdiff.mjs). Off, nothing changes (worldhash and simhash SAME).
- LEARNER RULES OF THE ROAD (12-16 night, worker EH; PASSED 12-16 late, default; docs/specs/tctraffic.md section 8, ENGINE.md "LEARNER RULES OF THE ROAD"): owner: "add right of way to the junctions", "20 to 30 cars on the level". From the road graph's own data (ai/roadRules.ts, no level data added): the left (outer) lane on roundabouts; give way on entering a roundabout (the old gate, now reading only cars going round in the lane); a road that ENDS at a junction (side road, slip road) gives way to the stream of the road it joins (and, turning right, the other lane too); a right turn off a road that goes on gives way to oncoming cars; conflict = a car's time to the junction point within -2 s .. +2.2 s of the waiting car's; arrival order sorts two cars that wait for each other, 25 s timeout last. FOUND: the centre, east and west roundabouts (circleLoop at y = 0 ends 1e-15 m off its start) were open two-way roads in the graph (no direction, gate or lane); with the switch a closed lane is within 1e-6 m. MEASURED (node, 100 % + ?tcbusy, 600 s, fixed N moving): 20 moving is clean (0-1 cars over 60 s, 5-10 put-backs, against 4-8 and 30-45 without the rules); 25 and 30 still jam in episodes (put-backs 14-57 and 36-40): narrow T of Oak Close, the west ring roundabout knot, lot entrances; the rules cut stands and put-backs by a third to a half but not the contacts. The top of the slider with both switches is 20-30 (RULES_TOP): the foreman decides the number. THE PLAYER SEES 1.3 / 2.3 / 2.5 / 3.2 cars within 100 m at 15 / 20 / 25 / 30 moving, 0.1-0.4 in a screen. Parked 217 (61 %) unchanged. Frame cost at 30 moving: x4 browser median 35.6 ms, p95 72-89, worst 0.8 s (today 18-35, 37-52, 125). Off, nothing changes (worldhash d23093c0b383014e..., simhash e5d593308a5e17ac... SAME).
- TEST CENTRE FIX 2 (12-14, worker BN, branch worker/tcfix2): parked cars are REAL traffic cars (ai/trafficParked.ts: handbrake on, asleep until touched, within 40 m of a mover they join the contact pass, then stepped by stepTrafficBody until still for 1 s); Bay.carId / carPaint name them, game.traffic.parked = { car, bay, live, asleep }. MEASURED (tools/scratch/_tcparkhit.mjs, node, same order as sim.ts, hatch into a parked hatch / van, then the same with a plain car with the handbrake on, then with the footbrake held): 30 km/h hatch into hatch: hitter and parked both 0 km/h after 4 s, parked car moved 5.43 m, bill 305 / 305 for parked, 305 plain-handbrake (5.44 m); footbrake plain moved 2.22 m (the handbrake is not a full brake, as asked); 60 km/h: parked 10.3 / 8.3 km/h, bill 1105, plain-handbrake 9.7 / 9.6, bill 1095; van 30: moved 6.89 vs 5.72 m, bill 418 / 212 both; van 60: bill 1417 / 813 vs 1434 / 818. The parked car's first contact step is not stepped (it is woken the next), so hits can read 2 for 1. In the game (tools/scratch/_tcparkdrive.mjs): a hatch at 30 km/h into a parked car woke 1, pushed it 9.7 m, parked bill 458, player 158; at 60 km/h 29.6 m, bills 1407 / 538; 52-58 fps with 10-18 parked cars live. LORRY HANG: not a game hang: scanyah-r450 loaded in the Test Centre (both switch sets), test-track and sandbox, driven 8 s each: 57 fps, no page errors, moves normally. A tool that sets the tractor's x, y and not its trailer (the screenshot tool's teleport) drags the trailer from where it was: 240-2600 km/h, bills of millions, 8-30 fps (reproduced with the trailer moved beside it too: 237 km/h at once, so the pin needs the game's own reset/placement, not a position write). Chevrons: board across the way in, arrows to the driver's left (clockwise). Markings: double dashed give-way across the approach lane only, hazard dashes (6 on 3) before roundabouts, solid stop or give-way pair at each T, white disc on the mini, ring edge lines off (noLines), edge lines only on the dual carriageway. Frame cost of the parked cars still not measurable: the laptop was loaded by other jobs for every run (Sandbox start read 70 ms median at x4 in the last).
- TEST CENTRE, STEPS 1+2 (12-14, worker BN, branch worker/tcmap; ?tcmap=1; docs/specs/test-centre.md section 8, ENGINE.md "THE TEST CENTRE"): the level as data, dressed, 600 x 450 m, no AI parking / missions / licence. MEASURED: ring 1401 m, tightest radius 12.8 m (16 m window); 8 roundabouts; 354 bays (212 forward, 56 reverse, 86 parallel) as Level.bays (world/bays.ts); 214 paint marks, 319 props, 309 solids, 52 own street lights (the lamp plan of category test adds 24 floodlights round the floor and a double row of 12 street lights), 35 lanes, 24 cones. HILL: a Bump table (bumps cannot make a constant grade; Level.climb works only along the subtrack): bumpAt on the built level gives 8.00 % at x 57 (the painted box), 14 m at 7 % or more, 2.3 m high, 4.5 % cross fall from the middle to the road edge. LAPS (node, no browser): bench driver 84.4 s (hatch) / 76.3 s (4x4); racing AI hatch mobile 79.5 s, realish 73.2 s, real 70.0 s, all 0 s off the road; track-rwd real 57.6 s off 3.8 s / 1.5 m at m 1173; ring roundabout radius 14 m (at 18 m the racing line cut the island and the AI ran 6-8 m off at 85 km/h at every ring roundabout, 3 s each; at 11 and 13 m, 0 off). FRAME (CPU x4, quiet laptop, median work ms, standing): supermarket car park 20.3 (p95 33.5), car park A 18.6, Park Street 17.4, R3 17.8, ring start 16.8, residential 17.2; the Sandbox start 15.0 (p95 23.9) in the same run. The 171 two-point paint marks (dashes) cost about 4 of those ms at x4 (drawPaint strokes every mark every frame, no culling): an off-screen skip in render/road.ts drawPaint would remove it (not done: shared code). Zones: a tarmac zone is crisp only as a boxed panel, which writes its surface name across itself: the level uses a tarmac copy with an empty label; the wet pan is an ordinary zone with the game's ragged edge. propcheck, barriercheck OK; tools/scratch/_tcclear.mjs finds nothing on a road except the parked cars in the two parking streets (their lanes include the bays).
  approved 12-14 (owner: "make them up with our naming rule"), WRC stage names: Portugal Fafe = Fafe Flyover; Germany Panzerplatte = Panzer Pancake (a slab road is flat).
- ESTONIA JUMPS AS LIPS (12-14, worker CC; owner: "didn't notice jumps ... terrain more severe"): ouninpohjadress.ts Jump gains OPTIONAL `drop` (Estonia only): the face climbs `half` m as H (x/half)^1.6 to a SHARP lip (grade H 1.6 / half), the road then falls H (1 - sin) over `drop` m and runs out flat; no `drop` = the old cosine hump (every other stage unchanged). The old crests (max grade 7-24 %, smooth top) gave 0-0.9 s at careful pace; the road bends at radius 50-200 m almost everywhere, so the five lips are hand-picked on its straightest runs (m 360 / 640 / 1000 / 1530 / 2250; free run before 45-80 m, after 65-175 m; the radius rule off: straightR 30, apartM 200): 1.2 / 3.0 / 2.6 / 1.8 / 2.2 m, face 24 / 28 / 26 / 24 / 26, drop 18 / 32 / 30 / 22 / 26 (lip grade 8 / 17 / 16 / 12 / 14 %). MEASURED (node, rally-4x4, autodrive; air s / m): careful 0.44 / 1.05 / 0.89 / 0.60 / 0.60 at 91 / 112 / 99 / 81 / 75 km/h; throttle flat from 40 m before 0.56 / 1.09 / 0.89 / 0.69 / 0.77 s; the two big ones 1.2 s at 140 km/h. Hardest touchdown closing speed 5-11.5 m/s (steepground.ts LAND_HURT 13: no damage under it; the biggest is the nearest). Crowds moved: two at the take-off, one 105 m past (none where a car comes down); trees already clear 110 m past. Demo driver 152 s, 0 hits, bill 0; pro AI (no crest model; no Estonia code) flies them at 83-141 km/h, 0.3-1.1 s, closing under 10 m/s; aidrivecheck bench 150.1, mobile 95.9 s off 25.8 s / 10.6 m @1660, real 97.3 s off 54.9 s / 19.0 m @1314 (before 100.2 / 22.6 and 95.2 / 18.3); the real AI runs wide out of the R 80 bend at m 940-1000 and meets the 1000 lip from the grass (as before, m 1002). A car forced to 140 km/h into the 1530 or 2250 lip meets the next bend close past the landing. worldhash and simhash SAME with the switch off.
- EL CONDOR and WHAANGA COAST (12-14, worker BK; docs/specs/wrc-condor.md, wrc-whaanga.md; the eighth and ninth WRC stages): same trace tool (wrcstagetrace.mjs condor|whaanga: new options dataset (SRTM 30 m: EU-DEM has no Argentina or New Zealand), fromM, reverse, coast) and builder (wrcstage.ts: new spec options covers and crowdsClear). Condor: RP14 Camino de las Altas Cumbres, OSM ways 128163649 (last 1.2 km), 681264620, 396983194, 681264617, 396983201, 5.2 km real / 2.6 km game, DRIVEN UPHILL, 1270-1480 m, gravel on dirt, boulders + scrub + crowds on rock knolls, no jump (heights show no crest). ROCKS (12-14 follow-up, worker BK): condordress.ts clusters (every 10 m each side 4-7 boulders 3-12 m off the edge, bigger further out, outcrops 5-8 m every 55 m 16-40 m out), none nearer than 13 m to the edge within 30 m of a bend (turn over 0.4 rad per 30 m) on either side, so the rocks stand on the straights and the bends' runoff stays open; 258 -> 601 rocks, solids 376 -> 719; demo driver 221 s 1 hit -> 223 s 3 hits at the finish bales, no rock hit; aidrivecheck real 162.6 s off 26.5 s / 8.3 m (before 162.2 s / 8.6 m). A first denser version (no bend rule beyond 11 m) hit rocks at the hairpin exits (7 hits, bill 470). Whaanga: ways 108705227, 1280734236, 108705226, 5.0 km real / 2.5 km game, south to north, gravel on grass, shelterbelts, the sea = scenery water covers laid from the OSM coastline (way 188183949). ASSUMED: both sections, directions, widths 6.5 m, hours, climate warm (no snow ever, so neither is steep AND snowy; real Altas Cumbres can snow). GRADES (10 m, after flattenHairpinRise): Condor max 18.8 %, 140 m over 15 %, none over 20 %; Whaanga max 17.0 %, 50 m over 15 %. The plateau top of the same road (2000 m) came out 33.5 % max / 590 m over 15 % (hairpin flattening piles the climb onto the straights between 15 hairpins), so the section was moved down the road: scan by start m 0..14000 gave 33.5, 46.8, 58.7, 53.5, 44.4, 26.6, 23.3, 25.3, 24.8, 23.1, 18.8 (10000), 20.0, 24.1 max %. Whaanga road keeps 190 m+ (real) off the coast, so the sea is 100 m+ off the road in the game and shows on the map screen, thumbnail and overview, not beside the car. MEASURED 12-14 (rally-4x4, 3 AI, stagecheck): Condor demo 221 s, 1 hit (45 km/h, no solid or cone listed), Whaanga demo 194 s, 0 hits, neither stands still; aidrivecheck with overbrake + gravelai: Condor bench 218 s, mobile 172 s off 2.7 s / 2.7 m, real 162 s off 27 s / 8.6 m at road m 1341 (the four tight bends m 1228-1471); Whaanga bench 192 s, mobile 151 s off 2.3 s / 1.3 m, real 146 s off 23 s / 8.4 m at m 366 (Fafe in the same run: mobile 121 s off 6 s, real 118 s off 43 s / 9.3 m). Frame time (CPU x4, 5 AI, autodrive, framecheck, laptop shared, noisy): work median ms Condor 53, Whaanga 61, Fafe 117 in the same run. Tool fixes: framecheck waits for window.__game (60 s, GAME_WAIT_MS) and its page code is an async function (an error rejects); thumbs.mjs keeps the gated ids already in index.json. Consistency audit against Fafe / Sardinia / Acropolis (node, tools/scratch-style dump): category rally, menu label RALLY STAGE, noLines, chequered start and finish, tape posts, chevrons, flags, bales, boards, marshals, trucks as the generated dressing gives; no gantries (Sardinia only has them, Fafe and Acropolis none); propcheck OK, barriercheck OK; venueaudit as Fafe's (a few board / crowd overlaps and loose tyres in props from the shared stage dressing).
  approved 12-14 (owner: "make them up with our naming rule"), WRC stage names: Argentina El Condor = El Condor-Blimey; New Zealand Whaanga Coast = Whaanga Wipeout.
- CORSICA and MEXICO (12-14, worker BO; docs/specs/wrc-corsica.md, wrc-mexico.md; the tenth and eleventh WRC stages): same trace tool (wrcstagetrace.mjs corsica|mexico) and builder (wrcstage.ts: new spec options lines (a tarmac stage keeps its edge lines, as Turini; every earlier stage passes none = no lines as before), loose (cactus as loose objects) and boardsClear (a sponsor board 18 m long swung onto the road by a bend is dropped; propcheck had two on the road)); roadside scatter as a plan in the new world/levels/wrcscatter.ts (corsicadress.ts, mexicodress.ts are plans). Corsica: the D 56 (Strada d'Appricciani / Bocca Vella) north-east of Ajaccio, OSM ways 701822222, 1286414159, 1102370962, 1102370961, course from 0.5 km, 5.0 km real / 2.5 km game, DRIVEN UPHILL 427-470 m (EU-DEM), tarmac 6.5 m over grass (foreman 12-14: was 5.5 m, the pro AI cut the zigzag and the demo hit a rock), edge lines like Turini, 11 hairpins (least radius 5.7 m, none pushed), maquis scrub + pines/oaks + granite boulders + dry-stone walls 5.5 m off the edge + crowds, climate warm. Mexico: gravel track (grade3) NW of Guanajuato, OSM ways 199286678, 742226045, 742226046, course from 2.5 km, 5.0 km real / 2.52 km game, in the way's direction, 2453-2661 m (SRTM 30 m), gravel 6.5 m over dirt, no lines, scrub + red boulders + loose cactus (4 m+ off the edge; snap and puncture) + crowds, 4 hairpins pushed apart (3.1 m -> 5.2 m), climate warm. ASSUMED: both sections, directions, widths, hours (11:00, 14:00), no snow, no drop beside the Corsican road (the builder has none). SECTION CHOICE (grade after flattenHairpinRise over 10 m, max %, windows of 5 km): the D 4 north of Ajaccio (5.1 km, 14 hairpins) 85 %, 960 m over 15 %; D 1 windows 33.5, 27.8, 18.5, 6.2, 2.7, 17.5, 16.3, 16.1, 41.5, 53.9, 22.3, 14.4; D 181 20-198; D 56 15.5 at 0, 13.5 at 0.5 km (chosen), 14.2, 18.9, 21.3 ...; D 70 10.3, 17.6, 34.7, 24.7; Mexico gravel ways 20.3 / 15.2 (chosen) / 164.6 for the 7.8 km way, 38.7, 26.6 for the 6.5 km way. GRADES (10 m, after flattening): Corsica max 13.4 %, none over 15 %; Mexico max 15.2 %, 10 m over 15 %, none over 20 %. MEASURED 12-14 (rally-4x4, 3 AI, stagecheck): Corsica demo 169 s, 1 hit (a cone, m 2123; at 5.5 m it was 174 s, 3 hits in the zigzag of four hairpins at m 2100-2400), never stands still, AI line 181 s; Mexico demo 221 s, 0 hits, AI line 202 s. aidrivecheck (overbrake + gravelai, rally-4x4): Corsica at 6.5 m bench 167 s, mobile 134 s off 0.8 s, real 139 s off 30 s / 6.4 m at m 2196 (at 5.5 m: mobile 137 s off 0 s, real 152 s off 58 s / 16.4 m) (the PRO runs wide and cuts the zigzag: Fafe real off 43 s / 9.3 m, Condor 27 s); Mexico bench 219 s, mobile 172 s off 4.4 s / 5.3 m, real 160 s off 28 s / 6.8 m at m 2140. Frame time (CPU x4, 5 AI, autodrive, framecheck, slot 1): work median ms Corsica 55 (p95 104), Mexico 49 (p95 116), laptop shared and noisy (Condor 53, Whaanga 61, Fafe 117 in an earlier run). Consistency audit against Fafe / Condor / Turini / Acropolis (tools/scratch/_wrc4props.mjs, counts per km): category rally, menu label RALLY STAGE · FRANCE / MEXICO, chequered start and finish, tape posts, chevrons, flags, bales, boards, marshals, service park, crowds as the generated dressing gives; tarmac Corsica noLines false = edge lines both sides, no centre line (as Turini), gravel Mexico none (as Fafe); no gantries (as Fafe and Condor); props within 12 m of the edge per km: Corsica 175 boulders and wall stones, 79 scrub, 10 trees; Mexico 29 boulders, 29 scrub, 45 cactus (Condor 29 boulders, 10 scrub; Fafe 4 boulders, 15 trees); propcheck OK for both (Turini's own 9 fail as before), barriercheck OK, venueaudit: Corsica 2 prop-on-prop (tree / rock under a crowd), Mexico none (Fafe 1, Condor 4). Tool: stage header comment wrapped under 100 characters. Both behind their switch (the lists, menu and laplengths.mjs sets them on to store the laps).
  approved 12-14 (owner: "make them up with our naming rule"), WRC stage names: France Corsica = Corsican Corkscrew; Mexico Guanajuato = Guanajuato Guacamole.
- JAPAN and CROATIA (12-14, worker BS; docs/specs/wrc-japan.md, wrc-croatia.md; the twelfth and thirteenth WRC stages): same trace tool (wrcstagetrace.mjs japan|croatia) and builder (wrcstage.ts: new spec options rails (keep the stage dressing's armco guard rails on the outside of the ordinary bends, cut within 2 m of the road's edge and where two corners' rails overlap: barriercheck had one at 1.75 m), dressClear (scenery keeps clear of the dressing's boards at 18 m and its tyres) and patches (stretches of the road in another surface)); wrcscatter.ts gains villagesBeside (house and church blocks), vineyardsBeside (rows of small trees) and a loose-object kind choice in cactusBeside (hay bales). Japan: Aichi road 490 + the start of road 19 east of Toyota, OSM ways 117257684, 117261305, course from 3.5 km, 5.0 km real / 2.5 km game, 6.5 m tarmac over grass, SRTM 30 m heights, 2 hairpins (10.1 m, none pushed), conifer plantation (a try every 1.5 m, 5 m+ off the edge, 92 % conifers) + guard rails + crowds, climate warm, hour 10. Croatia: Krapina-Zagorje county road 2215, OSM ways 162470558, 1079586087, 1132078778, 1132078777, course from 6.8 km, 5.0 km real / 2.5 km game, 6.5 m tarmac, EU-DEM heights, no hairpin, 5 patches of 10-14 m of the existing broken tarmac on the straightest stretches, villages (red roofs, church), vineyards, hay bales, climate warm, hour 15. ASSUMED: both sections, directions, widths, tarmac on Japan's road (OSM gives no surface), hours, no snow, no cliff. SECTION CHOICE (5 km windows every 500 m, hairpins over 100 degrees in 80 m, steepest 100 m, SRTM / EU-DEM smoothed): Japan roads 366 and 364 7-13 hairpins and 16.9-17.6 %; 490/19 from 3.5 km chosen (2 hairpins, 14.6 %); Croatia road 2215 from 6.8 km chosen (0 hairpins, 4.4 %), road 2248/22039 first km 18.5-19.1 % over 100 m. GRADES (10 m, after flattenHairpinRise): Japan max 6.5 %, none over 15 %; Croatia max 4.8 %, none over 15 %. MEASURED 12-14 (rally-4x4, 3 AI, stagecheck): Japan demo 141 s, 0 hits, never stands still; Croatia demo 125 s, 0 hits (with 4 added crests of 0.4-0.7 m: 2 hits at m 1751, bill 207-695, 129-133 s, so no crest is built; with 30-45 m patches the pro AI ran 24.6 m off at the patch against 9.7 m, so the patches are 10-14 m). aidrivecheck (overbrake + gravelai, rally-4x4): Japan bench 137.5 s, mobile 103.6 s off 0 s, real 110.3 s off 33.2 s / 14.2 m at m 866 (the S-bend; Corsica real 6.4 m, Fafe 9.3 m); Croatia bench 121.6 s, mobile 72.7 s off 0 s, real 69.1 s off 14.3 s / 9.7 m at m 1480 (the same road without patches 14.6 s / 10.5 m). Frame time (CPU x4, autodrive, framecheck, slot 1, same run): work median ms Japan 80 (p95 130), Croatia 70 (p95 132), Corsica 49 (p95 84); Japan has 1594 props, Croatia 1126, Corsica 1209. venueaudit: Japan 12 tyres in props (the stage dressing's own: Corsica 21, Fafe 7), Croatia 12; propcheck OK for both, barriercheck OK for both.
  approved 12-14 (owner: "make them up with our naming rule"), WRC stage names: Japan = Cedar Sayonara; Croatia = Croatian Crumble.
- ESTONIA (12-14, worker BV; docs/specs/wrc-estonia.md; ?estonia=1; the fourteenth and last WRC stage): same trace tool (wrcstagetrace.mjs estonia) and builder (wrcstage.ts); plan in estoniadress.ts. Jump crests as Fafe / Ouninpohja: ouninpohjadress.ts Jump gains OPTIONAL straightR and apartM (placeJumps' radius rule and 400 m spacing, per jump; no other stage sets them: this road bends at radius 50-80 m all the way and under the old rules 1 of 5 crests could be placed). Road: Veski - Prangli (ref 18135, gravel) + Korgemae, OSM ways 41809880, 1294723531, 1294723532, 1187910747 east of Elva (58.17 N 26.77 E), course from 0.9 km, 5.3 km real / 2.65 km game, in the chain's direction, EU-DEM heights, mean grade 0.1 %, 6.5 m gravel over grass, no lines, no hairpin. 5 authored jumps at road m 700 / 1050 / 1500 / 1940 / 2400 (1.2 / 1.8 / 2.4 / 3.0 / 3.4 m, half length 28 / 26 / 24 / 22 / 22), landings kept clear of trees (26 m, 60 m before to 110 m past), crowds at each; forest of pines and birch (the leafy tree is the birch; firShare 0.55) a try every 2 m, 5 m+ off the edge, nearBias 2.4; three fields (m 330-520, 1290-1470, 2060-2200) with round bales; climate warm, hour 14. ASSUMED: section, direction, width, hour, no snow, warm climate for the no-snow rule. SECTION CHOICE (windows of 4-6 km of the area's gravel roads, ten longest chains with EU-DEM heights, crests = smoothed height minus the mean of 100 m either side, summed over 1.2 m): Veski - Prangli 5 crests / 11.0 summed / 7.7 % steepest 100 m; Vissi - Voore 10.7; Neeruti - Makita 9.7; Marjamae - Toutsi 8.4; others under 7; the first cut (from 2.6 km) had a 4-hairpin jog at chain 6.3-6.5 km, so the course is cut from 0.9 to 6.2 km. GRADES (10 m, after flattenHairpinRise): max 8.0 %, none over 15 %; the authored crests peak at 24 % over 3 m of road (Ouninpohja's 3.2 m / 22 m the same shape). MEASURED 12-14 (rally-4x4, 3 AI, stagecheck): demo 152 s, 0 hits, damage bill 0, never stands still (final forest; 152 s too with the first, thinner one). crestcheck (node, autodrive, careful, rally-4x4): air 0 / 0 / 0 / 0.01 / 0.88 s at 101 / 101 / 81 / 82 / 80 km/h; flat out from 120 m before: 0.52 / 0 / 0.56 / 0 / 0.27 s at 163 / 57 / 154 / 123 / 158 km/h (a bend before the second crest holds the speed down); track-rwd flat out up to 1.34 s. aidrivecheck (overbrake + gravelai, rally-4x4, final forest): bench 150.4 s, mobile 100.2 s off 37.4 s / 22.6 m at m 2079 (the R 20 m bend), real 95.2 s off 51.8 s / 18.3 m at m 1314 (with the first, thinner forest mobile 10.9 m, real 17.3 m); the same road with no jumps: mobile 94.3 s off 21.0 s / 6.3 m, real 96.5 s off 54.7 s / 21.7 m at m 1002, so the jumps are not the cause (the pro runs wide on the radius 50-80 m bends: Fafe real 43 s / 9.3 m, Japan 14.2 m, Corsica 6.4 m). Frame time (CPU x4, autodrive, framecheck, slot 1, two rounds interleaved, work median ms): Estonia 82.5 / 65.5 (p95 158 / 123), Corsica 56.6 / 51.2 (p95 92 / 83); props Estonia 1051, Corsica 1209; ground tiles painted Estonia 801-804, Corsica 402-461 (the faster gravel lap covers more ground); the laptop is noisy (round 1 slower for both). Consistency audit against Fafe / Ouninpohja (tools/scratch/_bvaudit.mjs): category rally, menu label RALLY STAGE · ESTONIA, noLines true (gravel, as both), chequered start and finish, tape posts, chevrons, flags, bales, boards, marshals, service park and crowds from the generated dressing, no gantry (as Fafe; Ouninpohja has 0.5 a km), no lines / tape / minimap / HUD change of its own; trees within 12 m of the edge 73 a km (Fafe 15, Ouninpohja 21: the forest is nearer); propcheck OK (Turini's own 9 fail as before), barriercheck OK, solidcheck OK, _fmload 0 page errors at both sizes, worldhash and simhash SAME with the switch off, venueaudit 4 prop-on-prop, 8 tyres in props (Fafe 1 and 7). Behind its switch; credits, thumbnails, laplengths (2650), menu label, category, climate, test list entry added.
  approved 12-14 (owner: "make them up with our naming rule"), WRC stage name: Estonia = Estonian Lift-Off.
- CREST / DIP WARNING BOARDS (12-16, worker DK; ?crestsign; owner 12-15: jumps on a straight cannot be seen coming; "a yellow diamond ... like chevrons are for corners"): ONE system for every level, world/crestsigns.ts. RULE (one, from the road's own ground: terrain.ts heightAt along the centre line every metre, the course only): the rally-4x4's two axles driven over it at 100 km/h through the loads.ts spring (susF, susZ, DROOP 0.22 m, gravity x VERT_G). SEVERE CREST = both axles off the ground 0.25 s or more (steepground.ts LANDING_AIR, the game's own "an airborne spell counts as a landing"); the model gives Estonia's five 0.44 / 1.02 / 0.87 / 0.55 / 0.58 s at the speeds crestcheck measured (91 / 112 / 99 / 81 / 75 km/h: 0.44 / 1.05 / 0.89 / 0.60 / 0.60 s). SEVERE DIP = axle load 2.0 x weight (bump stop 2.6) AND the road sags 0.3 m under the chord 8 m either side; not on a lip's face or within 60 m of a landing. WHERE: rally stages, hill climbs, public roads only (menuCatOf rally / hillclimb / roads, the data SIGNED_CATS), never circuits, rallycross, SST, ovals, test grounds (their jumps are built ramps) and never a Dakar stage (level.dakar: open desert, no roadside signs, its dips 0.3 m undulations). THE BOARD IS A CHEVRON BOARD (kind chevron, field face crest / dip: same loose object, 45 kg, topple, crush, chevron sound), yellow, black mark (two big dots = crest, a U = dip), render/crestsign.ts. PLACED SIGN_BEFORE_S = 1 s = 28 m before the lip at 100 km/h, 5 m past the road edge, outside of the bend there, left on a straight (the game keeps left), slid up to 30 m earlier / 9 m later or to the other side to clear props (whole footprint against props, loose objects, trees' canopies); landing clear zones untouched. WHY 28 M: the camera is north-up and zoomed by speed (10.4 px/m landscape, 7.2 portrait at 100 km/h) so only about 18-27 m of road ahead is on screen along the short axis; a board 69 m before (the first try, 2.5 s) was off screen until the car was 17 m from it. LIST at 100 km/h: Estonia 5 crests (362 / 642 / 1002 / 1532 / 2253 m); Ouninpohja 2 (2099, 3199; at 150 km/h also 641); Killder 4 (367, 841, 1436, 1558); Fafe 1 (370); Sweaty Lamb 1 (1181); Acropolis 1 dip (2261); nothing on Spikes Peak, Shelsley, Prescot, Turini, Sardinia, Safari, Panzer, Condor, Whaanga, Corsica, Mexico, Japan, Croatia (relief but no flight at 100 km/h). Tools: tools/crestsigns.mjs (the list per level, --speed=km/h), tools/scratch/dk-shots.mjs (pictures from the second PC as base64), dk-look.mjs (look-ahead).
- Safari (12-08; docs/specs/wrc-safari.md): the fourth WRC stage, the Kedong track near Naivasha traced like Sardinia with SRTM heights (Kenya is outside EU-DEM: tools/safaritrace.mjs), 7.5 m red earth, acacias, termite mounds, two scenery-water splashes across the road (Level.covers water:true), dressed by wrcdress.ts, no painted lines.
- MORE STONES (12-12; world/morestones.ts in finishLevel, highway/vergestones.ts; owner: small stones standard, only on off-road ground, not on race tracks): a stage level (catOf rally, not a hill climb) with under 0.6 x STONES_PER_KM = 150 loose stones a km gets stones up to 150 a km: pebble/rock/small boulder by spikesdress.ts rollStoneKind, from 1.2 m past the road edge (Dakar's hidden route 3 m) over a 14 m band (Dakar 40 m), seeded by the level id, 40 m clear of start and finish, clear of solids, barriers, loose objects, props, water, Dakar gates, villages, wells, camp, oasis, rock features; the fair-stone rule applies. 150 is the middle of the WRC stages with their small rocks as stones (per km of stage: Ouninpohja 145, Sardinia 146, Safari 172, Acropolis 183, Spikes Peak 167, Turini 122). Added: each stage-*/gen-*/sweaty-lamb/killder about 285-313 (148-156 a km), Dakar 1-3 +660 / +528 / +642 (144-146 a km in all, were 37-45); the WRC stages and Spikes Peak are left alone. None on circuits, ovals, rallycross, hill climbs, test grounds. The highway: a patch of 6-13 stones on one verge 3.5-10 m past the road edge, one 400 m window in 2.5 has one (~12 stones a km over 5 km: 61 in 5 km), open roads only (no walls, no city), tagged with the road distance like the litter. Frame time (CPU x4, autodrive lap, work ms median, 3 rounds interleaved): stage 22.0 off, 22.6 on; highway 29.9 off, 27.8 on (noise). Dakar demo driver (tools/dakarcheck.mjs, RAC3R_QUERY adds switches) times off / on: 227.8 / 227.5, 196.8 / 196.8, 262.1 / 267.9 s (+2.2 %), no gate missed. Stones that were already there and break the edge or solid rules (not this pass): Spikes Peak 17 pebbles on the road, Turini 35 and 4 in solids, Ouninpohja 12, Sardinia 7 in solids.
- STONES, SOFT EDGES, SALT WEAR, FLUID SOAK (12-14, worker BZ; ?stones2 ?softedge ?saltwear ?fluidsoak, each its own switch, all off = worldhash b52a80c3 and simhash f92a864b SAME): (A) ?stones2: the owner's "too few stones" was the rule itself, not a skipped level: morestones.ts tops a stage up to STONES_PER_KM = 150 only when it has under 0.6 x 150 = 90 a km, and every WRC stage already had 136-183 a km (Fafe 137, Panzer 163, Condor 138, Whaanga 136, Corsica 136, Mexico 136, Japan 139, Croatia 141, Estonia 140) and Dakar 1-6 144-145 (6: 129) after the old top-up, so the pass did nothing for them; 150 a km over a 14 m band is one stone per ~190 m2 and the band is uniform, so few lie where a car drives. On: STONES2_PER_KM = 300 for every isStoneGround level (rally stages incl. Dakar 1-6, Estonia, the generated stages, plus a hill climb whose road is loose; a tarmac one is not) topped up whatever it has, and the band's draw raised to the power 1.8 so half lie in the nearest ~4 m. Counts a km before / after: Fafe 137 / 300, Panzer 163 / 295, Condor 138 / 293, Whaanga 136 / 294, Corsica 136 / 300, Mexico 136 / 299, Japan 139 / 300, Croatia 141 / 295, Estonia 140 / 295, Dakar 1 144 / 277, 2 144 / 274, 3 145 / 277, 4 145 / 276, 5 142 / 280, 6 129 / 278, Ouninpohja 145 / 293, Sardinia 146 / 300, Safari 172 / 296, Acropolis 183 / 300, Turini 121 / 289, generated stages 137-156 / 262-299; Spikes Peak (tarmac road) and the tarmac hill climbs, circuits, ovals, rallycross, test grounds unchanged. 300 is a placeholder dial (the owner's call). Checks: tools/scratch/_stonecheck.mjs: 0 added stones in a solid or on a road (the 4 on Turini's road are old), propcheck as before (Turini 9 known), solidcheck OK. (B) ?softedge: hard edges found: the ellipse patches (Dakar 6's 422 salt-crust ellipses, the oasis grass patch: a clean antialiased curve) and a road of ONE loose surface (blend.ts addRoadEdgePatches ran only for roads with 2+ sectors: Fafe, Condor, Mexico, Estonia, Ouninpohja, Sardinia, Safari, Acropolis edges were clean cuts); no level has zones, and the covers are scenery water only (not loose ground). Fix, the same blend squares: addPatchEdgePatches (a rim step of 1 m: a square of the patch's own ground out to 2.5 m past the rim, one of the ground under it in to 2.5 m, triangular density, none under another patch of the same look) and the road-edge fringe for single-surface roads (not a hidden route); Dakar 6 blend squares 31,351 -> 79,516. (C) ?saltwear: a real surface SALT CRUST (surfaces.ts 'salt': the dirt road's mu / peakK / longK / plough to the number, so no pace plan or grip moves; its own look, mark, spray; sound, tyre group, roll, wheelspin and AI side room read it as dirt), because the old patches were plain dirt and wore by dirt's rule (dirt holds 79 % after 2 passes: nothing showed); now wear.ts BASE_WEAR salt -> dirt in 2 passes (as grass -> dirt), and dig.ts nextBaseOf / saltWornTo: to MUD by the dirt's own dirtToMudChance (dry 25 % cool .. 3 % hot, wet more), else the dirt below. 200 cells, 20 C: 2 passes 128 dirt + 36 mud of 164 salt, 4 passes 109 / 55, 8 passes 79 / 85. (D) ?fluidsoak: before, loose ground that was in oil.ts SOAKS (sand, gravel, dirt, mud, thick mud, long grass, bush, trap) swallowed a spill with no sign and grass, short grass and snow took it as a full slick pool. On: sand, gravel, salt, dirt, grass (3), bush, mud, thick mud, snow, packed snow, trap take a STAIN: the wear cell holds the liquid as its cover with oilGen 1 (so it never spreads by wheel or water), is the ground's own grip (soak.ts isStain, wear.ts getWornSurface), and is drawn by the GPU field as a dark stain (glfield.ts kinds 9-11, coverlooks.ts STAIN_LOOK: oil near black brown, diesel amber-brown, milk cream, soft rim); it fades after SOAK_S: sand 8 s, gravel 10, salt and dirt 14, grass 20, mud 28, thick mud 32, snow 36 (measured one cell each: tools/scratch/_soakone.mjs); a tanker leak or crash spill reaches SOAK_REACH 0.6 as far on soft ground. Tarmac as today. Splash and bow wave: liquidOf already had per-liquid colours but mixed 22-50 % white (water's way); on, coverlooks.ts SPLASH_LOOK: oil 38,26,16 (8 % white), diesel 214,178,96 (20 %) with 30 % of its drops violet-green, milk 246,244,236 (0). Water in puddles is not changed (a puddle on soft ground already churns to mud: WATER_MIX). SALT-LAKE LOOK FINDING: on Dakar 6 the ground palette (tilesPalette) maps worn dirt and mud to grey-beige, so worn salt reads as grey squares, as the level's field mud already does - not changed. FRAME (dakar-1, the stoniest: 1,732 loose objects off, 2,565 on, of them 901 -> 1,734 stones; tools/framecheck.mjs, CPU x4, autodrive, 3 rounds interleaved on slot 1, the laptop shared with another worker's runs so 30-80 ms): work median off 78.5 / 35.5 / 74.6 ms, on 51.8 / 29.7 / 79.0 - no cost shows above the noise. Page load with every switch on (_fmload.mjs, both sizes): 0 errors. Tools: tools/scratch/_stonecount.mjs, _stones2check.mjs, _saltwear.mjs, _soakone.mjs, _edgeaudit.mjs.
- DAKAR HILLS AND PITS (12-12; src/dakarhills.ts): after dakarterrain.ts's own, in a stream of its own (the seed's twist) so nothing else moves: 1.6 hills (2-6 m tall, 10-25 m radius) and 2.6 pits (1-3 m deep, 4-12 m radius) a km of route, found by dakarterrain findSpot (off the route, gates, landmarks, villages, wells, the ends 140 m) with the dune shortcut's straight line reserved; height and depth held to slope 0.6 (h x pi / 2r: the walls of a deep narrow pit are not a trap). New per stage 10 / 8 / 10 hills, 16 / 14 / 16 pits (0.9-1.3 hills and 1.5-2.1 pits per km2 of map bounds). Level.bumps are in bumpAt on Dakar (no roadside or climb there): the height, the slope force and the shading all read them. Driven (tools/scratch/_hilldrive.mjs): over the 6 m hill at 14 m/s the car climbs to z 7.3, pitch up to 30 degrees, 1.1 s of air off the far side at 22 m/s; the 2.9 m pit: z -2.1, pitch 30, out the far side at 14 m/s. Stage times above. Stones of Dakar's own (dakarjunk.ts, 230-240 a stage) were already there before ?morestones.
- DAKAR 4-6 (?dakar456, 12-14, worker BA; docs/specs/dakar.md): three more stages on the SAME builder, a THEME (src/dakartheme.ts, data: how much of each existing feature a stage lays; CLASSIC = stages 1-3's own numbers, so they build exactly as before; no new hazard, no second builder). NAMES approved 12-14 (owner: "make them up with our naming rule") (owner to pick): Pairs-Dakkar 4: Canyon Clatter (8 h, seed 8821, 6.25 km: 40 buttes / hoodoos / arches at 1.5 x size and 20 m + half size off the route, 9 rock fields, R 70 m bends, gravel and hardpan, little sand), Pairs-Dakkar 5: Dune Sea Slog (18.3 h, seed 9929, 5.33 km: 8-11 big dune fields, 22 large dunes, humps at 1.9 x height, sand 83 % of the ground, a 230 m shortcut field, few rocks), Pairs-Dakkar 6: Salt Flat Scoot (12.5 h, seed 4419, 6.72 km: gentle R 130 m route, few features, a pale playa = src/dakarplaya.ts, Level.patches of the level's own dirt (same grip, no new surface) drawn with a 'playa' look: the concrete texture in salt colours, added to SURFACE_ART only with the switch on so no other level's pixel palette moves). FINDING: the ground field draws sand / gravel / concrete as texture layers over the base ground with no base fill, so every Dakar stage's "sand" reads as the brown base with its grain; only the playa has a pale base of its own (not changed: stages 1-3 stay as they are). PROOF the switch off changes nothing: worldhash SAME, simhash SAME. Stage times, driven (rally-4x4, tools/dakarcheck.mjs demo driver, 3 AI): 4 251 s 15/15 gates, 5 216 s 13/13 gates (sand 87 % of the run), 6 wrecked at 177 s by an AI car running into it at ~145 km/h (14/16 gates before). lineRun predicts 233 / 183 / 215 s (stages 1-3: 212 / 191 / 226); AI field (6 AI, seed 7, mean finish s): stage 1 175, 2 190, 3 233, 4 234, 5 193, 6 232; resets per car 0-2 on stages 1-5, 1-5 on 6 (cause not proven: the demo driver's wreck on 6 was an AI car hitting it from behind at ~145 km/h; the AI there run 140-165 km/h). SALT LAKE RESETS (12-14 follow-up): per-step dump on dakar-6: the AI take bends at 40-60 m/s (the planner reads mu x peakK = 1.18 g on dirt: ai/line.ts, shared, not changed), run 15-100 m wide and hit solid rocks, pits, cactus, stones or a gate's poles, take damage (dmgHits to 13), slow to a stop and are put back; the stops sat at the same bends for every car. Data fix: SALT_LAKE routeClearM 60 (classic 9): resets per car, seeds 7 / 21: 24 in all -> 10. The AI finish table is of the cars that finished before the player's finish ended the race (the queue starts every 30 s). Frame time (CPU x4, 5 AI, autodrive, first 600 frames, tools/framecheck.mjs, laptop shared with other jobs, so noisy): work median ms dakar-1 46 / 64, dakar-4 41 / 82, dakar-5 41 / 32, dakar-6 33 / 35 (two rounds); BUSIEST STRETCH (12-14 follow-up; the densest 70 m ring of objects in the first 3 km, reached by driving there with tools/framecheck.mjs's autodrive, work median ms, two rounds, the laptop heavily shared so all numbers are 2-3x the quiet ones): dakar-1 152 / 141, dakar-4 60 / 80, dakar-6 82 / 80 - the new stages are no heavier than dakar-1. The earlier hang was not the stages: framecheck waits a fixed 4 s for the game, and on a loaded machine window.__game was not there yet, so an exception inside its async executor left the promise unresolved forever (the tool needs a wait for window.__game; not changed). Consistency audit: category rally, label DAKAR STAGE, climate desert, laplengths, thumbnails, gates (every 400 m, 72 m, 4 poles + flags), map screen, compass, minimap-off all as 1-3. Nothing solid within 10 m of any route centre line (propcheck clean), none on a gate line.
- THE LITTLE ROCKS MOVE (12-07, passed 12-12, always on, no switch; world/looserocks.ts, tools/rockcheck.mjs): every static 'rock' prop up to SMALL_ROCK_S = 1.2 m across becomes a loose stone of the cones system (kind by stoneKindOf: stone under 0.5 m, stonemid under 0.9, stonebig above - Spikes Peak's rule) in one finishLevel pass, its solid box removed; bigger rocks stay solid. Audit (rule off): static small rocks 1,207 on 80 levels - Ouninpohja 580, Sardinia 599 (+208 big), Dakar 8-18 each (+ ~280 big); the generated rally stages' rocks are all over 2 m (211 on Col de Fromage ...), Turini's cut rocks are big. Now: 0 small static rocks on every level.
- WRC STAGES AS THE GENERATED STAGES ARE (12-07, owner: "painted lines on the gravel is not what we do"): gravel and dirt stages set sub.noLines (stagegen.ts: painted edge lines only on the tarmac theme), no centre dashes (laneDash is the highway's); the dressing is stagegen's own (world/levels/wrcdress.ts: chevrons, flags and cones at corners, start and finish gantries with flags and tyre stacks, FINISH and STOP boards, sponsor boards, marshals, service park); Level.bushes as the theme; no ghostDir (the hill climbs' up/down).
- THE GROUND FIELD (12-07, owner: the Dakar ground "too harsh in the transitions and too specific"): Level.groundField (world/groundfield.ts, render/ground/fieldpaint.ts) - the base ground's material by seeded multi-octave value noise cut into bands per layer, dithered at the edges (a cell takes the next band's material by chance near an edge), anchors that pull a material round a place; evaluated on the 0.5 m grid at each cell's centre so wear.ts groundSurfaceAt (grip) and the painter (chunks of 32 m, run-length rect Path2D per material, cached) agree. Only Dakar uses it (src/dakarfield.ts, owner 12-07: mostly sand and gravel, hardpan = the base dirt a few %, mud bits ~5 %, salt pans ~2 %; anchors pull sand round dunes, hills, bowls and wadis by a noise-wobbled reach, never a circle; edges dithered 0.07 noise units wide; painted as snapped-pixel pattern runs per 32 m chunk, rows culled to the view). Dakar also: Level.resetToTrail (RESET puts you on your own breadcrumb trail ~2 s back, never the hidden route; tools/resetcheck.mjs), loose junk and movable stones by seed (src/dakarjunk.ts), large dunes, many potholes, the map's you is a red X; its hard patches and zones are gone (the oasis' grass patch stays). There was no ground-material noise system before: coverfield.ts is weather covers only, blend.ts squares at change points only. The flyover picture (render/flypicture.ts) does not draw it.
- OWNER 12-07 ON THE WRC STAGES: no Spikes Peak cliff dressing (roadside drops, scree, drop posts, and Level.roadRiseAt, which switches on render/droplooks.ts and dropcliff.ts) on Turini, Ouninpohja or Sardinia: plain verges, trees, rocks. THE TAPE NEVER CROSSES A SOLID PROP: world/tapefair.ts cutTapeAtSolids cuts a run at any solid it would cross (a post inside one is dropped); on every level with tape (stages, rallycross). MEASURED (tools/scratch/_tapecount.mjs, rule off): 751 tape stretches cross a solid prop on 9 of the 18 levels with tape, all generated stages (col-de-fromage 147, mont-brakefade 166, brrrmeatballen 123, ikeaflatpack 113, llanfairsheepdip 79, pen-y-cowpatt 62, gen-forest 29, sahara-sandpants 26, wadi-dusty-bin 6); with the rule 0. venueaudit reports 'tape over a prop'. THE FAR GROUND of a hill road (highway/hillground.ts) was the road's mean rise on its world-y row: tens of m off the road's own height (Turini mean 25.6 m, worst 195); the fair far ground is a 100 m grid of the road's mean rise (Turini 6.7 m / 89, Ouninpohja 4.2 -> 1.1, Sardinia 11.4 -> 1.4); Spikes Peak 72.9 -> 4.4 m and Shelsley 9.7 -> 3.4 m with the fair rules (default since owner 12-07) (their ground is unchanged without it).
- THE HAIRPIN CLIFF (12-07, MEASURED with bumpAt on a grid, tools/scratch/_ground.mjs): the ground beside a hill road takes the rise of the nearest road point, so at a hairpin whose legs lie ~8 m apart it stands a 10-20 m wall across the apex (Turini m 1047: 80.4 beside 69.5; Spikes Peak m 3588: 209 beside 229) - THE cause of the demo driver's stalls there, with the AI. world/levels/hairpinrise.ts holds the rise flat through each hairpin (same total rise): always on Turini, with the fair rules (default since owner 12-07) on Spikes Peak (which then finishes under the demo driver in 306 s). Beyond the road's 50 m reach the ground height is 0 (a 140 m cliff off the road at Turini's height): a wrecked car 50 m out cannot come back.
- PEBBLE FIX (12-12; owner: "yes mostly, a few is ok"): the stones that were already there and broke the rules. (1) A loose stone inside a solid prop (tree, board, big rock) is moved to the nearest free spot by the morestones rules (off the road by 1.2 m, clear of loose objects, props, barriers and solids; rings of 0.5 m out to 8 m) or dropped: one pass in finishLevel (world/morestones.ts moveStonesOffSolids), a shared filter not a rule of each level, because the stones (spikeStones rock props, spikeRocks) and the trees, boards and rocks come from separate dressing that does not know each other, in six levels. (2) Spikes Peak's and Turini's pebbles (spikeRocks) lay from 0.6 m inside to 0.8 m past the road edge by design: a pebble that would lie within 0.3 m of the edge is laid 0.5 m past it (further out where another leg is near, dropped if none), except those on road turning under 15 deg in 12 m and 500 m of road from the last one kept (never a bend). In stonecheck, ?pebblefix off to on: on-road pebbles Spikes Peak 17 to 3, Turini 35 to 4 (Turini 727 to 722 stones: 5 pebbles of a hairpin found no spot); stones inside solids Turini 4, Ouninpohja 12, Sardinia 7, Safari 1, Acropolis 2 all to 0; every other level's counts unchanged. worldhash with the switch off SAME as before; on: only those six levels differ.
- FAIR STONES AND TAPE (12-07, the fair rules (default since owner 12-07); world/levels/spikesdress.ts, world/tapefair.ts): the loose-stone rule (no stone bigger than a pebble within 1.2 m of the edge, drop posts 1.6 m out and none through a tight bend) and the tape rule (no rally tape on a bend tighter than 12 m radius: the tape posts stick to a car and stop it dead) always apply to Col de Turini, Ouninpohja and Sardinia and to the existing levels only with the fair rules (default since owner 12-07) (Spikes Peak's world hash differs with it). The demo driver (tools/stagecheck.mjs) stalled at Turini's m 1040 kink (R 6.8) in tape posts from both runs.
- Sardinia (12-07; docs/specs/wrc-sardinia.md): the third WRC stage, a grade-2 track near Pattada traced like Ouninpohja (tools/sardiniatrace.mjs), 6.5 m road, no roadside drop, boulders and cork oaks 5 m off the road; authored crests dropped (the demo driver left the road after the second).
- Ouninpohja (12-07; docs/specs/wrc-ouninpohja.md): the Turini trace tool on Ouninpohjantie (gravel, EU-DEM heights, half scale), cut to the middle 4 km after the full 6.6 km ran 6.7 min under the demo driver; jump crests are cosine humps added to the rise (ouninpohjadress.ts), placed on straight stretches (radius over 220 m for 80 m before, 50 m after); crest radius 2L^2/(H pi^2), weightless above sqrt(g R). tools/stagecheck.mjs drives any stage with the demo driver and 3 AI (the demo driver stalls at tight hairpins with loose stones on Spikes Peak and Turini too).
- Col de Turini (12-06; docs/specs/wrc-turini.md): a WRC stage traced from the map like Spikes Peak (tools/turinitrace.mjs: OSM ways + EU-DEM heights, half scale, hairpins pushed apart only where they would fold), laid as a point-to-point stage with the hill ground (highway/hillground.ts). No snow is drawn: the weather lays it (Level.snowy). Night by default (Level.hour).
- Dakar v2 (12-07; docs/specs/dakar.md): terrain from src/dakarterrain.ts (hills, bowls, hidden pits shown only by the hill-shading, wadis, raised-table drops, oases, ground patches) on the engine's own bumps / patches / water cover; gates are tall banner poles (render/props/gatepole.ts); the map shows you as a faint blinking arrow (menu/dakarmap.ts, tools/mapcheck.mjs); a gold compass tick points to the next gate (hud/compass.ts). Lessons: a `ramp` bump is a wall from its low side (stalled the demo car) - use `table`; a ring of gravel or mud round a pit read as an obvious hole - shading only; every scatter object stays 9 m off the route line (clearOfRoute). tools/framecheck.mjs reads its extra query from argv[3], not RAC3R_QUERY (an ignored query looks like a hang).
- Dakar (12-06; docs/specs/dakar.md): open-desert stages from a seed (src/dakar.ts), laid as a point-to-point stage like Spikes Peak with the route HIDDEN (Subtrack.hidden); gates are flag lines judged by game/gates.ts (miss = 60 s on shared.stage.pen); track cuts are off there (game/order.ts cutsLive); the compass takes the minimap's corner; the pause MAP is landmarks only. ASSUMED values are marked in the doc.
- Distance (?sounddist, 12-06): ONE law for positional sounds, src/audiodistance.ts gainAt(distM, loudDb, nearM?): reach 20 m x 10^(dB/20), 1 inside a tenth of it, then near / distance, faded over the last 30 %, duller with distance (4200 -> 1400 Hz). The sound's own level stays on top. Other cars' engines (?aiengines): reach 65 m (AI_ENGINE_REACH_M), N voices (AI_ENGINE_VOICES, measured), Doppler (c + v_you) / (c - v_it), 0.8-1.25; not positional (unchanged): your own car, road sounds, wind, rain, the stadium crowd.
- SOUND TWINS AND SURFACE SOUND VARIETY (passed 12-08, no switches: the default): lightning with the thunder, the BEST blink, the pit stop's results on its sounds' clock and the Dakar gate poles (game/pitstop.ts, ghostrun.ts, gates.ts, render/lightning.ts); every ground's varied loop (audiosurfacevar.ts, audiosurfaceset.ts) is the only road-loop path, so the ground loops start once every road file is in (a little after the squeals and the roll). The levels harness waits for them and runs the ground rows on the audio clock (audiolevels.ts roadCase), but those five rows (gravel, grass, snow, ice) swing by up to 10 dB from run to run (the voices' timers are real time), so tools/scratch/out/polish/levels.* still holds the old single-loop numbers: check the ground loops in the game (voices and levels per ground) instead.
- SUPER TRUCKS FROM REAL NUMBERS (PASSED 12-08, no switch; was ?sstlook, owner: "I don't really like how they look, and they feel a bit too slippy and slidey ... based on real images"): newcars11.ts SST1L / SST2L and render/sstlooks.ts, render/carprofile2.ts. Sources in the file headers (Wikipedia "Stadium Super Trucks"; The Checkered Flag 2015): 1,300 kg, 4.09 m x 1.75 m, 35 in tyres, 660 mm of travel, 600 hp, a big rear wing; the wheelbase, CG, track, tyre width and stiffness are estimates. MEASURED (tools/scratch/_sstfeel.mjs, _sstTune.mjs, _sstCatch.mjs): the old trucks' peak grip was normal (1.07 g tarmac, 0.68 dirt) - the fault was a step of the wheel at 80 km/h on tarmac spinning them (overshoot 1.29, never settling, 58 deg of slip) and a slide never settling; the cause was a light yaw, no rear wing and a very stiff rear axle. NEW: yaw inertia x3.4 (as the other rear-drive car), a rear wing (downforce 0.8, aero 1.3), cornering stiffness 17 x the front axle's load and 22 x the rear's (was 17 and 24). Left alone: mu, the power, the 3-speed gearing (the final drive follows the 35 in tyre). Held-throttle slides stay (a 600 hp rear-drive truck): with the power out they settle at 2-7 deg.
- TROPHY TRUCK FROM REAL NUMBERS (12-08, owner: "maybe check them too"): src/ttfeel.ts (sources in its header: Wikipedia "Trophy truck", Jimco and Mason Motorsports specs). MEASURED before (tools/scratch/_sstTune.mjs): peak grip normal (0.88 g tarmac, 0.63 dirt, 0.67 gravel), coasting past the limit 1-4 deg, but a step of the wheel at 80 km/h ended at 21 deg (tarmac), 37 (dirt) and 15 (gravel) and took 3-7 s to settle; after: 3, 5 and 5 deg in 1.1-1.5 s, grip 0.93 / 0.61 / 0.69 g. Changes: 2,800 kg (was 2,500; sources 2.7-2.9 t), yaw inertia x3.4, the rear axle stiffer (190000 against 160000), the 40 in tyre. The held full-throttle slide stays (39-40 deg: 850 PS, rear drive). Laps +0.4 s Thruston, +0.3 s sst-lalively. Also checked, not changed: the monster truck and the tractor (coasting 2-7 deg, no runaway) and the 4x4s (4-5 deg).
- THE BEETLE IS CULLED (12-09, owner: "cull the beetle, we aren't getting it right"): the Folksvagon Beetel 1200 (folks-beetel1200, kind beetel) is deleted with every reference (row, tables, painter, plan, traffic weight, tools). A saved profile that owned it still loads (profile.ts re-seeds from ROSTER and falls back the active car). Do not redraw it unless the owner asks.
- THE KEI THREE ARE CULLED (12-12, owner): the Suzooki Capuchino, Honder Beet and Dyehatsu Copenn (suzooki-capuchino, honder-beet, dyehatsu-copenn) are deleted with every reference, as the Beetle (rows, tables, painters, plans, traffic weights, tools); a saved profile that owned one still loads (profile.ts re-seeds from ROSTER and falls back the active car). The Smurt Roadstar stays, alone in Sports up to 1.2 L: it races one-make, accepted by the owner (do not pad the class). The core/fixes.ts header still names their old switches (history).
- LORRY PULL (12-12): flat ground gives every cab and rig 0.00 m of zero-steer drift (measured: no bias in the rig physics). On the endless highway the 3% crown (level.camber.crown, ONE value for every road type) puts the lanes on one slope, and the trailer's own slope force was never applied (applyGround sets trailer.slopeLat / slopeYaw but stepBody ignored them), so a rig drifted about 1.4x its cab. Now: crown 0.015, and stepBody adds the trailer's slopeLat and slopeYaw (the same applySlopeForces law, no second one; slopeLong left out: the cab's own slopeLong already hauls the rig). tools/scratch/_rigpull_node.mjs (LEVEL=highway GROUND=1 S0= HWSEED= RIGPULL=) measures the zero-steer drift.
- WRC SHADE (standard, passed 12-12): glshade.ts. Every level with a roadRiseAt (the WRC stages, whose roadRiseAt only returns null, Shelsley, Spikes Peak) shades as any level: 4 bands, crisp cells, the height term of cellShade, with the height taken from the nearest road point's height (render/roadheight.ts: querySubtrack on 2 m squares, blended between four, kept per level) so a hillside above the road is not one pale wash. The drop looks (scree) are unchanged. The old climb shade (12 soft bands, no height term, blurred and wobbled cells, the 'soft' shader uniform, render/shadeblend.ts) is gone. tools/scratch/_shadehist.mjs (WRCSHADE=1) prints the bands.
- LORRY ROLL SOUNDS (12-08, owner: "there wasn't any crash sounds when it rolled over"): the roll's impacts are sized by the spin and the speed change, which a heavy body keeps small, and a trailer is a body of its own 10 m behind the cab, heard as another car's (crashNearness: x0.2-0.4 at that range). game/crashsounds.ts scales a ROLLING body's impact and roll-crunch sizes by its mass (audiorollheft.ts rollHeft: (mass / 1400 kg)^0.45, 1..2.4: a tractor x2.1, a rig x2.4, a car x1) and hears the player's own trailer as the player's. Audio side only; nothing in the sim changes. tools/scratch/_rollsounds.mjs prints the sounds before and after per vehicle and trailer.
- Road sounds (PASSED 12-06, the only road sounds; snow = three crunch loops by speed, ice = its slide hiss by speed): real recordings (src/audioroad.ts, tools/lib/roadfx.mjs, assets/sound/roadfx/): squeal crossfaded by slide kind (skid-1 corner, -3 brake, -6 slide, -5 spin), hard surfaces only; gravel / grass loops; a thump per hit, per kerb stripe (2.0 m). Tarmac: the road's roll (roll-1, CC0) in place of the old hiss; rain: two loops crossfaded by WEATHER.rain into the WORLD group. Credits in CREDITS.md (gravel / grass / bumps are CC BY-SA).
- Crowd and wind (passed 12-06, the default): src/audiocrowdwind.ts (one crowd voice in WORLD, one wind voice in CAR; files baked to one RMS by tools/lib/crowdwindfx.mjs into assets/sound/crowdwind/; fed by game/crowdscene.ts from sim.ts updateAudio). Crowd = the louder of the stadium START (a grandstand level, fly-in to the green, 2 s fade; STADIUM_GAIN 0.8, passed) and the PASS-BY (any 'crowd' prop by its centre, any grandstand by its NEAREST EDGE; full within 20 m, 0 at 40 m; PASS_GAIN), in a session only. Wind: 0 below 161 km/h, smooth to WIND_GAIN at 250 km/h. PASS_GAIN 0.6 and WIND_GAIN 1.6 are the owner's by-ear picks (12-06: V2, W3; the options were V1-3 0.45 / 0.6 / 0.8, W1-3 1.0 / 1.3 / 1.6). Offline demos through the game's own code: tools/scratch/_cwdemo.mjs.
- Tyre and liquid sounds (?tyreliquid, 12-06): src/audioliquid.ts plays the picks (assets/sound/tyreliquid/, baked by tools/lib/tyreliquidfx.mjs from tools/sounds/rec/tl-*.wav; sources in TYRELIQUID-SOURCES.txt). The sim only NOTES moments (liquidqueue.ts: startLeak, world/oil.ts spillPatch when a patch lands, engineheat waterBurst when water shows); game/liquidsounds.ts takes them and reads the leak fields (tyreLeak slow, engLeak, oilLeak) each frame. One distance call: audiocrash.ts crashNearness. All levels in one table (audioliquid.ts LIQUID). A TANKER'S SPILL (?cargospill, 12-08): the split tank notes 'tankgush' (world/tankspill.ts, only when a leak really opens: a nudge or a failed roll notes nothing) and the gush (spillgush, LIQUID.tankGush, 10 dB under the glug, a linear fade over its length) plays as a WORLD sound at the trailer's distance; while it leaks, game/liquidsounds.ts addTankerGlug holds the glug loop (spillglug, its seam crossfaded in the bake) with its level by the flow and the litres left (no pitch change), fading out when they are gone. Fuel and milk: the same two sounds. tools/spillsoundcheck.mjs measures it in the game; tools/spillmix.mjs builds the listening page.
- Cargo trailers (12-08): a trailer spec carries `cargo`; the sprite cache keys on it (carsprite.ts), and the rolled body's profile, roundness and side picture do too (render/cargoroll.ts, rollbody.ts, carprofile.ts). A tanker's leak (world/tankspill.ts) opens from the trailer's roll state (rolling or roof 900 L/s, side 500 L/s, tipping by lean) and lays its pool along and beside the tank, growing with the litres out: a pool laid only under a lying trailer is hidden by it. The trailer takes its ground's height (a car 1.4 m or more above passes over it: contact.ts) and traffic and the AI see it as a car (game/sim.ts realCars).
- A car (or a loose piece) leaving a rolling, tipped or lying trailer leaves EXACTLY as it was drawn (owner 12-12: it releases at the trailer's angle, with momentum): its roll angle and rate are the trailer's (cargoloose.ts leaveDeck stores rollPhi / rollW; world/loadthrow.ts dropCar), its spot the deck spot incl. the lean's height offset (rowOf), its velocity the trailer's plus yaw rate x the lever arm plus its own slide, its heading the trailer's, its yaw rate the trailer's; no side knock, no heading jitter (a hit-thrown piece keeps its jitter). A rear exit adds nothing either (owner 12-12: FALL_REAR_MPS and its hit() damage are removed; the car keeps the trailer's speed at its spot plus its own slide).4 along the heading: the fall off the rear end; it also pushes the car FORWARD, a doubtful sign - left, owner to decide). A car released while the trailer lies still (w about 0) does not tumble: it settles by the traffic wreck body's own roll (side, roof or back onto its wheels); only a release in the middle of a roll carries a real spin. Measured: tools/scratch/_releasedump.mjs (the zF setter samples once a physics step).
- LORRY PANELS (owner phone test 12-12 "the tanker leaked this not fuel": ~40 grey slatted pieces round a rolled trailer): the trailer is ONE body id (scanyah-trailer) whatever its cargo, so its 'panel' (a curtain section) and 'boot' (rear doors) parts came off a tanker too, up to LORRY_PART_CAP 40 over a roll's impacts; world/debris.ts isMissingPart drops them for a tanker, a flatbed, a timber (haulage), a military and a transporter body (owner 12-12: no curtain sections without a curtain; they shed only a wing and a bumper; a box keeps its panels and doors, the curtainsider all) (measured on the Lab and the sandy stage: 3-14 panels before, 0 after; the tanker still leaks 7-8 kL in a roll). The load layout is looked up by the cargo id only (cargoloose.ts layoutOf: no id = the default curtainsider, a tanker, a bare deck or an unknown id = no pieces; an unknown id warns once). A stale TRAILER pick was NOT reproduced: menuflow launch -> chooseTrailer, the pause > MAIN MENU > garage > LAUNCH flow (tools/scratch/_staleflow.mjs) and 7 back-to-back launches (_stalechoice.mjs) all raced the last pick.
- A FREED CAR ROLLS (owner 12-12: only with broken straps, otherwise no): along the deck a car piece with strap 0 is held by a road car's rolling resistance (cars.ts ROLLING_RESISTANCE, 0.015 g, the vehicle's own rollC), not the 0.3 g of crates; the 6.6 % grade at the highway start alone moves a freed car back (0.65 m/s2). Across a tilted deck its tyres still grip (DECK_MU car 0.3). Strapped cars: 0 m slide in every scene (pull-away, brake, climb, both sizes).
- A TRANSPORTER'S CARS LEAVE WITH THE ROLL (owner 12-12 "cars coming off should roll"): while the trailer turns faster than CAR_FREE_W 2.4 rad/s (roll.ts SETTLE_W) its cars' straps break at once (cargoloose.ts breakStraps) and the turn throws them out (cargodeck.ts spinOut: w squared x the car's height from the roll axis, at most 30 m/s2, on top of the deck slope), so they leave at steps 115-189 of a run (the roll starts at step 61) instead of 187-577, still turning. The trailer's roll dies in about 0.7 s (the heavy body's quarter-turn damping), so the cars' roll after release is the wreck body's own (roll.ts settle): measured 0.3-1.3 half-turns, then upright, side or roof. A rolling pin-free trailer is no longer re-lined-up behind the tractor (physics/trailer.ts noteTowed: hitchTrailer's reset test read the tractor driving on as a jump because stepTrailer, which notes it, does not run while the trailer rolls).
- PALLET STACKS (owner 12-12: "flatbed pallet trailer needs to emit more pallets / stacks that split with impacts", 2 a stack): 'flatbed-pallets' is 26 places (13 rows x 2), each a 'palletstack' piece with its own strap (cargoloose.ts LAYOUTS; the same slide/exit rules, friction 0.4). A stack leaves as one loose object (DEBRIS palletstack 40 kg, drawn 2 high: render/objects.ts, render/deckpieces.ts) and comes apart into two 'pallet' objects by the tyre stacks' own chance (cones/coneConsts.ts STACK_BURSTS table: tyrestack -> tyres as before, palletstack -> 2 pallets; isStackKind in coneCar.ts and coneGrid.ts): hit by a car, a stack/pallet hitting it, or its landing (loadthrow.ts landStack: 3 m/s off the rear, 6 off a rolled side, 4 thrown by a hit, through stackBursts). Load mass unchanged: 14000 kg over 52 pallets = 269 kg a pallet, 538 a stack (a 13.6 m flatbed carries about 24-27 t, EST, so this is the lower figure). A rolled flatbed in the Lab threw 26 stacks = 9-12 stacks + 27-34 pallets after 9 s (35-46 load objects on the ground at a time; LOAD_PART_CAP 48 did not bind). Frame time of the spill at 390x844, cap 48 vs 64, 3 interleaved rounds (tools/scratch/_palletframe.sh): mean 17.48 / 17.59 / 17.77 ms against 17.55 / 17.69 / 17.48 ms, median 16.7 and p95 16.8-17.0 in both (headless is vsync-capped at 60, so this shows no cost, not the headroom): the cap stays 48. A rear hit (closing 26 and 45 m/s) and a pull-away with freed straps moved no stack (the hit thresholds free none; friction 0.4 holds them): stacks leave on a roll.
- LOGS AND CONTAINER ON A ROLLED FLATBED (owner 12-12 phone test: "the logs vanish after enough are popped out", "the image of the trailer didn't change when one came off"): the upright flatbed already drew every log, pipe, stack and container as its own piece, but a ROLLED flatbed drew the baked load in its body (render/cargoroll.ts profile and side picture) until the last piece left and then the bare deck at once. Now a rolled flatbed (pallets, pipes, container, logs) is the bare deck (cargoroll.ts isPieceLoad) and deckcars.ts draws the pieces still aboard over it where the roll puts them (deckpieces.ts showOnLean: middle swung round the trailer's middle, across size from its width at 0 to its height at 90 degrees; heights in HEIGHT_M). The loose container is a real 40 foot box (12.19 x 2.44 m, ISO 668; the layout has one container a flatbed, 12.2 m on a 13.6 m deck) of 18000 kg (the layout's 3.8 t tare + 14.2 t cargo; was 5 m and 2200 kg), collision circle r 1.3 (circles only: its ends are not solid); it slides as a loose object and does not tumble (owner's question open). Logs leave sideways only on a rolled or tipped deck (the agreed rule); there every freed log slides across at once (rows are 3 lanes, a log is 0.75 m: it is over the side in under a second, a car needs 2.5 m), and a roll frees 92 % of the pieces within 1.5 s. Run: a rolled logs flatbed shows 12 aboard = 12 drawn, then 8 / 3 / 0 as 4 / 9 / 12 lie on the ground; a rolled container flatbed draws the container beside the lying deck (it stayed aboard in 4 of 6 runs, the 65 % share), and when it left it lay as a 12.2 m box of 18000 kg, r 1.3. LOGS AND PIPES go one at a time per row: while the trailer turns faster than 2.4 rad/s breakStraps frees each after (pieces behind it in its row) x 0.3 s, loosen() leaves those waiting alone, and across a tilted deck they roll (ROLLING_RESISTANCE 0.015 g, as the cars) instead of sliding with friction 0.2; release steps from the roll's start, before: logs 124-496 in groups of 3, after: 104-382 spread 30-60 steps apart (tools/scratch/_logrelease.mjs).
- A tanker's leak (world/tankspill.ts) is a drip from one hole fixed in the tank's frame, as a car's sump drips from its sump (physics/engineheat.ts): never a scatter round the trailer. Lorry crash debris reuses the car's (world/debris.ts) with a lorry scale and extra panels; effects for the player's trailer go through render/tankdraw.ts.
- THE LONG-VEHICLE CAMERA (render/longcam.ts): not a camera of its own - inputs to the one in render/camera.ts. A cab with a hitched trailer (not pinFree), or one body of 7 m or more (buses 10.5/10.9, Routemaster 8.4, Kamass 7.9), is the rig. Its extent: rigZoom (the zoom fitting its corners with a 6 % margin, x0.88 headroom) is a second ceiling on the zoom TARGET stepZoom chases, so the existing spring and hold bands ease it (the old version clamped the zoom every frame and the zoom pumped: world scaling about the middle read as signs sliding). Reversing (along-speed under -0.5 m/s, off over 0.3): the zoom target gives up 18 % and followCar's look-ahead leans toward the rear; the look-ahead is kept where the rig stays in view (leadForRig), the HUD push is limited the same way (pushLimits: it expelled the rig on lab portrait), and the fly-in lands at the rig's zoom. A detached trailer: the cab's own camera. Scratch: tools/scratch/_longcam.mjs, _camstart.mjs, _camjerk.mjs, _camwarp.mjs.
- RESET / RESTART AND THE TRAILER (game/session.ts doReset / restartNow): physics/trailer.ts refitTrailer builds the trailer again (attachTrailer: full load, tank, no roll or damage; the repair bill carries over) and world/loadthrow.ts clearThrownLoad removes what it threw (loose objects with fromLoad, traffic cars with fromLoad - ai/trafficDrop.ts clearLoadCars). Place follows each button as before. Scratch: tools/scratch/_resetload.mjs.
- THE DECK (physics/cargodeck.ts; cargoloose.ts keeps the pieces): every piece has its OWN strap (hits wear by distance to the impact, landings the pieces over the rear axle, long corners the outer ones, rough ground all); strap 0 = free. A free piece slides ALONG its lane (a transporter deck, a flatbed row) kinematically: the deck pushes it with minus the trailer's smoothed acceleration (tau 25 ms) less g x the slope, deck friction by kind (0.18 pipes to 0.4 pallets) holds it; a hit's lost speed is its start speed. It cannot pass the piece in front: the knock wears that piece's strap by reduced mass x closing speed / (mass x 3 m/s) and frees it if it goes (restitution 0.35). The headboard stops the front, the rear is open, so pieces leave one at a time over the rear with their own velocity (no pop). Rolled (phase not tipping, or tilt over 0.5 rad): free pieces go across the width with the tilt's slope. A box's or curtainsider's freight stays as it was (freed pieces leave from the slot). Transporter cars off the side start a car roll (roll.ts) with the trailer's roll rate; off the rear they take a 3 m/s landing knock. render/deckpieces.ts draws a flatbed's or timber trailer's pieces one by one over the bare deck. Scratch: tools/scratch/_deckcheck.mjs (node only: rearhit, accel, brake, climb, roll).
- A LYING TRAILER'S LOAD (worker J, 12-12): a rolled body turns about its middle (render/rollbody.ts: row = y cos phi + z sin phi, z from the body's mid-height), so a transporter's cars are drawn as rolled bodies of their own at physics/cargodeck.ts rowOf and leave from that row to the side the trailer LEANS to (the roll angle wrapped to -PI..PI; the raw angle reads 3/2 PI for the far side). A trailer's roll object is absent for single physics steps in the middle of a roll (seen by a per-step probe): never undo roll state on one absent step (cross/slide reset only after 0.5 s upright). A car leaves a trailer only over the rear or off a rolled body; braking slides it forward to the headboard (tools/scratch/_deckgame.mjs scenes b, bf, a with STRIKER, d with RSPEED=33; _decksidenode.mjs in node).
- A trailer's load (physics/cargoloose.ts): the state is trailer.load (strap, pieces, damage); it is readable from a script and on ?dev=1. Strap wear counts only really rough driving, and a ground that moves faster than 12 m/s is the endless highway's window shifting, not rough ground. Released pieces are loose objects (world/loadthrow.ts) and a transporter's cars are driverless traffic cars (ai/trafficDrop.ts), so every system that handles those handles them. A rig's roll gives the trailer its roll state without calling hitRoll on it, so loads read the state (readState), not the impacts: test the real flow (tools/scratch/_cargoreal.mjs: the menus, then driven by keys), not scripted triggers. A transporter's six cars are real roster cars (physics/loadcars.ts), one table for the deck's picture, the rolled side and the dropped cars.
- The levels table's "layer plywood" row once read -101.6 (silence): a stale table from a partial run. Plywood plays (tools/layerplays.mjs: fence, pallet and a fast bush start it; a fresh full tools/soundlevels.mjs reads -10.4 dB). Run soundlevels in FULL before committing tools/scratch/out/polish/levels.*; a filtered run overwrites them.
- LOST WHEELS AND ENGINE DEATH CHECK (12-16, worker EJ, owner: "stub axles remain on F1 cars", "can the engine die on all cars"): the dark stubs are DELIBERATE, not a leftover: render/cars.ts drawLostWheel draws a 4 x 2 px dark rectangle at the hub of every lost wheel of a single-seater (render/carparts.ts isBare = spec.kind 'track': the F1 and F2 cars) - and nothing else, so with the wheel gone the arms that were drawn with it vanish too and the stub floats, joined to nothing. A closed car draws the snapped arms / subframe / strut (drawSnappedCorner) instead. Left alone, owner to decide: the realistic option is to draw the same snapped wishbone arms from the chassis to a short hanging hub on an open car too. Engine death works for every layout (ENGINE.md, LEAK ENDS); the one real gap, radiator and oil leaks read the front pair for every car, is ?leakends (under test).
- Torn corners (?armsgone, 12-06): a thrown suspension part (car.suspOff bit) is not drawn at its corner, top view and underside alike (render/carcorners.ts drawSnappedCorner, render/carunder.ts); the frame rail bends by the tearing hit's size (car.tearSize, set once in debris.ts wheelBits; railBendRad). Arms not thrown: the snapped stubs as before (standard since 12-12: always bent by the tear, armBendShare).
- Bent arms on a wheel still on (standard, 12-12): render/armlines.ts kinks each arm's and the shaft's middle back and in by armKinkPx(car.dmg[corner]) (render/carcorners.ts ARM_KINK_FROM_DMG, ARM_KINK_PX; 0 below a light knock); open cars always, a closed car through drawExposed, the underside via render/carunder.ts (body repainted when a kink changes, render/rollbody.ts kinksOf). Thrown pieces carry `tear` (debris.ts partSpawn) and render/carparts.ts draws them kinked.
- Bare trees (?treeshadow, 12-06): the only leaf loss is winter (render/trees.ts isBare); drawSeasonTree drew the canopy-sized shadow before checking, so a bare tree kept it. With the switch a bare tree's shadow is its trunk and branch squares only (drawBareShadow). No tree is stripped by a crash.
- ENGINE START SOUNDS and ROTARY VOICE (owner 12-15, worker CR; ?startsound, ?rotary, both under test): START by FUEL: DL1 (BigSoundBank s0189, Citroen Saxo 1.1, CC0) for EVERY petrol engine (the rotary too), DL3 (BigSoundBank 0967, Kia Carnival 2.9 diesel, CC0) for EVERY diesel (lorries, buses, tractors, vans, diesel cars); electric none. It plays where the car is, as a world one-shot (reach 80 m), only when an engine really goes off -> on: a parked car woken or let go (ai/standing.ts: Test Centre bays, breakdowns, fuel stop, the AI parker, possession, police) and a dead engine mended (damage.ts repair); never for a reset of a running car. Fuel = the car's engine kind (carlevels.ts ENGINE_SPECS), not a per-car list. Its visual twin is the exhaust (render/enginesmoke.ts reads engineOff); there is no separate start puff and no banner. ROTARY: A1 (made-1-rx7-road) for ALL rotary engines: families rotary2 (madza-rx7) / rotary4 (madza-787b) in the engine voice, rotor count per car (enginefamily.ts ROTORS), pulse rate rotors x rpm / 60. The only rotaries in the roster are those two. Credits in src/creditsdata.ts.
- Engine sounds IN THE GAME (owner 12-06: the approved ones are the only ones): the baked engine loops (M meaty or X meatier by engine level; every car has a family: i4, v8, diesel, six, ten, five, three, twin, twostroke, ev; the old live voice is deleted), gear change = the real Mustang recording, turbo = turbo 3 (Skyline GT-R whine, rising with boost and revs), dump valve = dump valve 1 (Evo VI puff; petrol turbos only, diesels none), pops = the generated r2 pop sets, police siren = siren 6 (Mike Koenig "Cop Car Siren", a level-flattened ping-pong loop, tools/lib/sirenloop.mjs; no siren if the file fails to load). Sources and licences: tools/sounds/rec/, src/creditsdata.ts.
  THE SOUND APPROACH (owner 12-05): realistic but clever - non-offensive, nice, pleasing, subtly
  gamified. Not a different sound for every car, but each APPROPRIATE to its car (families, subtle
  pitch / tone shifts to suggest the car); simplified is fine as long as it sounds right. GENERATED
  first, and better than today's; recorded files only where really needed. ORDER: 1 engine and
  driving (turbo, blow-off, exhaust pops); 2 other cars passing (Doppler); 3 rain, wind, ice, skids;
  4 crashes - LAYERED (owner: several sounds at once, e.g. thump + crunch + glass + debris, by what
  was hit); 5 VENUE sounds (crowd, PA ...). The engine REVS UP with the revs (pitch), a bit louder too.
  BAKED, NOT LIVE (owner): our own tool generates the sounds into small sample files; the game
  only plays them back (pitch / crossfade). THE VERSION FOLLOWS THE ENGINE LEVEL (owner 12-05): an
  I4 is the meaty engine, meatier from engine level 6; V8s and diesels / vans meaty, meatier from 8.
  Gear change: a brief soft grind + a small metal tick; a real gear GRIND event: not for now. No horn. Slave FM later. The settings screen (menu/settings.ts) gets SOUND volumes (owner
  12-05: "we could have a sound setting in the menu"); nothing else new there.
- Test links may bundle several small changes (quicker for the owner); a big or important one
  (the AI rework) keeps its own switch (10-24).
- The owner tests in DuckDuckGo too (phone and laptop): ask before closing it on the laptop.
- Slave FM is the owner's own project on the laptop: read it if needed, NEVER change it.
- WEATHER ONLY (10-24): no level- or stage-drawn snow, ice or puddles - the weather lays them.
  SCENERY WATER (lakes, rivers, fords, the highway's rivers and canals) never evaporates but can
  freeze. The test levels' surface samples (Lab, Test Track pads, Sandbox, Lab extension, the
  Castle Kum skid pan) stay. A level with no setting for what lies under its snow: make a
  logical call (snow stages: the road from the stage's seed).
- HANDBRAKE HEAT (10-24): the handbrake heats the REAR tyres; the fronts heat only by the
  turning they do (never by the handbrake itself).
- Every car / track / stage / brand / generated name is a parody pun. A car is named after its REAL
  counterpart, close to the real thing but different (owner 11-03): BMV 3 Serious (BMW 3 Series),
  Subaroo WRZ, Lamburghini Hurrikan, Folksvagon Gulf GTEye. Every car is based on a real car
  (its ROSTER row in cars.ts: its weight, engine, gears, tyres and drag; realcars.ts the helpers).
- ONE CAR, MANY SPECS (owner 11-22: "try not to repeat cars - but require the road version to be
  upgraded to meet race or rally specs"): a race / rally / RX / Dakar version is the road car upgraded
  to that spec, not a second car. Purpose-built racers with no road car (F1, SST) stay their own cars.
  HOW (owner 11-22, the agreed upgrade system - TODO H, RACE CONVERSIONS AND SERIES ENTRY): INCREMENTAL,
  through the normal upgrade levels, nothing new; a series sets the stats a car must reach (e.g. Sax Max:
  bodywork maxed for strength and weight) before it may enter, and its caps above which it must downgrade.
- ONE PARODY PER REAL NAME (owner 11-03: "make sure all our naming conventions are consistent ...
  dont go generating similar different ones if we already have that name parody"). Check this
  register before naming anything; reuse the entry; add every new one here.
  BRANDS: Dunlop = DUNFLOP (the Castle Kum footbridge said DUMLOP: ?namefix), Avon = AVAN, Kumho = KUM,
  Pirelli = PIRRELLY, SPUM (budget tyres / oil), CREEM OIL, Goodyear = GOOD YEAH (owner 11-03), Mickey Thompson =
  MICKY TOMSON, BFGoodrich = BF GOODWRENCH, Firestone = FIRESTONED, Michelin = MISHLIN, Yokohama = YOKOHAMMER, Hankook = HANKUK, Cooper = COOPA, Wanli = WANLEE (12-16, ?tyrerange; Nankang, Continental, Falken kept free).
  CARS: VW = Folksvagon, BMW = BMV, Subaru = Subaroo, Volvo = Volvoh, Chevrolet = Chevvy, Audi =
  Ordi, JCB = JCBee, Mini = Minnie, Lamborghini = Lamburghini, Nissan = Nissun, Peugeot =
  Pugoat (was Pugeot, owner 11-22), Ford = Fjord, NASCAR = Naffcar, Formula One / Two = Formula Won / Too, Porsche = Porch (owner-approved 11-16: the Porch 911
  GT3 Arr; a model's R = Arr, as the Volvoh V70 Arr), Caterham = Caterpillar (the Caterpillar Seven), Transit = Transfit (the Fjord Transfit), F-150 = Effing-150 (the Fjord Effing-150 Trophy Truck), Honda = Honder, Civic = Civvic (the Honder Civvic Type Arr BTCC), Land Rover = Lend Rover, Defender = Defunder (the Lend Rover Defunder 110), Focus = Focust (the Fjord Focust ST), Renault = Renolt, Clio = Cleo (the Renolt Cleo Cup, the Renolt Cleo RS 200). BATCH 1 (owner 11-22): Vauxhall = Vaxhaul (the Vaxhaul Coarsa, the Vaxhaul Ashtray), Skoda =
  Skode (the Skode Octayevia), Mercedes = Mershady (the Mershady Sprintah), the Fjord Fiester, Toyota =
  Toyoter (the Toyoter Yawris), the Folksvagon Pollo, the Nissun Cashcow, Kia = Kiya (the Kiya
  Sportsage); PEUGEOT = PUGOAT everywhere (owner 11-22; was Pugeot): the Pugoat 106, the Pugoat 306 Maxxi.
  BATCH 3, RALLY (the class plan's tables, owner-approved 11-29): Fiat = Fyat (the Fyat Sixcento Kit),
  Daihatsu = Dyehatsu (the Dyehatsu Sharade GTti), Suzuki = Suzooki (the Suzooki Swiff S1600), Hyundai
  = Hiyundai (the Hiyundai Coupay Kit), Lancia = Lunchia (the Lunchia Delta Intergrill, the Lunchia
  037); Adam = Adumb (the Vaxhaul Adumb R2), Puma = Pumah (the Fjord Pumah S1600), Megane = Meggarn
  (the Renolt Meggarn Maxi), Coupe = Coupay, Fabia = Flabia (the Skode Flabia R5), Seicento =
  Sixcento, Charade = Sharade, Swift = Swiff; the Pugoat 208 Rally4.
  BATCH 6 (12-06): Ariel = Aerial (owner 12-06: "like a car aerial"; the Aerial Atomm 3). PROPOSED
  12-06, owner to approve: Cavalier = Cavaleer (the Vaxhaul Cavaleer GSi), Mondeo = Mondayo (the
  Fjord Mondayo 2.0), MR2 = Em-Arr-Too (the Toyoter Em-Arr-Too 1.6), Atom = Atomm, FH = FH (the
  Volvoh FH 460, unchanged), 850 T-5R = 850 T-5 Arr (the Volvoh 850 T-5 Arr Estate), 406 = 406
  (the Pugoat 406 Estate, unchanged), Logan = Loggan (the Darcia Loggan MCV), Juke = Jook (the
  Nissun Jook), Alexander Dennis = Alexandar Dennys, Enviro400 = Envyro 400.
  THE F1 TEAM CARS (12-08, owner-approved 12-08 "f1 teams pass"): Ferrari = Freeari (F1-08), McLaren =
  MacLaren (MP-08), BMW Sauber = BMV Sowber (F-08), Renault = Renolt (R-08), Toyota = Toyoter (TF-08), Toro
  Rosso = Toro Rossa (STR-08), Red Bull = Red Bullock (RB-08), Williams = Willums (FW-08), Honda = Honder
  (RA-08), Force India = Force Indya (VJM-08).
  THE NEXT GEN CUP CARS (12-08, owner-approved 12-08 "we can pass them"): NASCAR = Naffcar (the Naffcar Chevvy Camarro ZL1,
  the Naffcar Fjord Mustung Dark Hoarse, the Naffcar Toyoter Camree XSE).
  BATCH 15 (approved 12-14 (owner: "make them up with our naming rule"), not approved; race builds of roster cars, one race row each): Nissan GT-R = Nissun
  GT-Arr GT3, Lamborghini Huracan = Lamburghini Hurrikan GT3 Evo, Aston Martin Vantage = Aston Martyr Vantage
  GT3, Vauxhall Astra (J) = Vaxhaul Ashtray BTCC, Hyundai i30 N = Hiyundai i30 N BTCC, Ford RS200 = Fjord
  Arr-Ess 200 Evo (Group B), Renault 5 Maxi Turbo = Renolt Cinq Maxi Turbo (Group B), Opel Corsa S1600 =
  Vaxhaul Coarsa S1600.
  BATCH 17, THE THIN CLASSES (names proposed 12-15 by the foreman, parody rule; each behind its own switch): Renault Twingo RS 133 = Renolt Twingo RS 133 (new road car, its R2 build the Renolt Twingo R2), Ford Fiesta Rally4 = Fjord Fiester Rally4 (race row on the roster's Fiester, the engine-swap path kept), Porsche 962C = Porch 962C, Mazda 787B = Madza 787B (no rotary sound: the four-cylinder note, as the RX-Sevven), Audi R10 TDI = Ordi R10 TDI (not the R18), Toyota Tundra trophy truck = Toyoter Tundrah Trophy Truck, a monster truck = El Torro Locko (bull-horn livery, a parody), John Deere 8R 410 = Jon Dear 8R 410, a Passat folkrace build = Folksvagon Passatt Folkrace (race row on the roster's Passatt Variant), VW I.D. R = Folksvagon I.D. Arr (hill climb, electric), Honda S800 = Honder S800.
  BATCH 16, THE DRIFT CARS (approved 12-15 (owner: "make them up with our naming rule"); five new road
  cars with a Drift Pro race row each, three race rows on roster cars): Nissan Silvia S13 = Nissun Sylvya S13
  (road; its id drift-s13 kept, the old drift car 'Nissun Sylvya S13 D' its race row), Nissan Silvia S15 Spec-R =
  Nissun Sylvya S15 Spek-Arr, Mazda RX-7 FD3S Type RS = Madza RX-Sevven, Toyota Chaser JZX100 Tourer V = Toyoter
  Chasah Tourer Vee, Nissan Skyline ER34 25GT-T = Nissun Skylane 25GT-T; race rows (a trailing D) on the Toyoter
  Soopra Mk4 TT, the Nissun 350Zed and the BMV Em3.
  BATCH 14 (approved 12-14): Peugeot 206 = Pugoat 206 XS (its 206 S1600 the rally build),
  Opel Manta 400 = Vaxhaul Mantah 400 (the Group B Manta 400 its rally build; Opel = Vaxhaul, Manta = Mantah),
  Audi RS2 Avant = Ordi Arr-Ess2 Avant, Fiat Tipo SW = Fyat Tipo SW, Audi A3 8L 1.8 T = Ordi Aye3 1.8T,
  Kia Picanto = Kiya Pickanto 1.0 (the Kiya Seed's maker), Citroen Xsara Kit Car = Citrone Xsarah Kit Car (the
  race build of the Xsarah VTS), VW Polo R Supercar = Folksvagon Pollo R Supercar (the race build of the Pollo).
  The Pugoat 208 WRX was not built (the 208 already holds its one race row, the Rally4: one race row per id).
  BATCH 13 (names approved 12-12): Hyundai i20 N = Hiyundai i20 N (the i20 N Rally2 its rally build),
  Citroen C3 = Citrone See3 (the C3 Rally2), SEAT Leon = Seat Leeon (the Leon Cupra 2.0 TSI), Hyundai i30 N =
  Hiyundai i30 N (the Fastback), Mercedes-AMG GT = Mershady-AMG GT, Aston Martin = Aston Martyr (the Aston Martyr
  Vantage; new register entry), McLaren 720S = MacLaren 720S (MacLaren: the F1 car's entry), Mercedes 190 E
  2.5-16 Evo II = Mershady 190E 2.5-16 Evo II, Renault 5 Turbo 2 = Renolt Cinq Turbo 2.
  BATCH 12 (approved 12-12): Jaguar XJR-9 = Jagwar XJR-9, Sauber-Mercedes C9 =
  Sowber-Mershady C9, Audi R18 TDI = Ordi R18 TDI, Peugeot 908 HDi FAP = Pugoat 908 HDi FAP, Chevrolet
  Silverado = Chevvy Silverardo (the Silverardo Trophy Truck), Bigfoot = Bigfut (the Bigfut Monsta
  Truck), Fendt 942 Vario = Fent 942 Varrio, Massey Ferguson = Massie Fergusson (the 8S.265),
  Fiat Nuova 500 F = Fyat Nova 500 F, Renault 4 GTL = Renolt Four GTL, Mercedes Citaro = Mershady
  Citarro.
  BATCH 11 (12-08, owner-approved 12-07 "pass it for now"): Peugeot 306 Break = Pugoat 306 Break, VW Passat =
  Folksvagon Passatt (the Passatt Variant), Ford Mondeo = Mondayo (the Mondayo Estate), Audi RS4 =
  Ordi Arr-Ess4 (the Arr-Ess4 Avant), Lotus 2-Eleven = Lotuss Too-Eleven, BAC Mono = Bak Monno,
  Lamborghini Diablo = Lamburghini Diabolo, Ferrari F355 = Freeari F355, Dodge Challenger = Doge
  Challenga, BMW X5 = BMV Eks5.
  BATCH 10 (12-08, owner-approved "pass it for now"): Fiat Uno = Fyat Uno (the Fyat Uno 1.1), Renault Clio = Cleo (the Renolt Cleo 1.2 RN), Fiat
  Panda = Pandah (the Fyat Pandah 4x4), Toyota Aygo = Aygoh (the Toyoter Aygoh 1.0), Nissan Micra =
  Mikra (the Nissun Mikra 1.3), Ford Fiesta = Fiestah (the Fjord Fiestah 1.25 Zetec), Ford Focus =
  Fokuss (the Fjord Fokuss 1.6 Zetec), Honda CRX = CRX (the Honder CRX 1.6 VTi), Nissan Pulsar =
  Pulsah (the Nissun Pulsah GTi-Arr).
  BATCH 8 PART A (12-08, owner-approved "pass it for now"): VW Transporter = Volkswagon Transporta (the
  Volkswagon Transporta T5 2.5 TDI), Citroen Berlingo = Berlingoh (the Citrone Berlingoh 1.6 HDi),
  Vauxhall Vivaro = Vivarro (the Vaxhaul Vivarro 2.0 CDTi), Transit Connect = Connectt (the Fjord
  Transfit Connectt 1.8 TDCi), Grave Digger = Gravedigga (the Gravedigga Monsta Truck).
  STADIUM SUPER TRUCKS (12-07, owner-approved 12-08 "we can pass them"): Stadium Super Truck = Stadyum Supa Truck
  (the Stadyum Supa Truck SST-1, the series spec; the SST-2 Lite, the lighter build).
  BATCH 9 (12-07, owner-approved "pass it for now"): Quattro = Kwattro (as the Ordi Sport Kwattro S1: the
  Ordi Kwattro 2.1 Turbo), MG Metro = Em-Gee Metrow (the Em-Gee Metrow Turbo), RS200 = Arr-Ess 200 (the
  Fjord Arr-Ess 200), BMW M3 E30 = BMV Em3 E30 (the E46 is the BMV Em3), Alfa Romeo = Alpha Romero
  (the Alpha Romero 155 Twin Spark), Honda Accord = Honder Accorde (the Honder Accorde 2.0i), Primera
  = Primerah (the Nissun Primerah 2.0 GT), Vectra = Vectrah (the Vaxhaul Vectrah 2.0), Laguna =
  Lagoona (the Renolt Lagoona 2.0 16V), Xsara = Xsarah (the Citrone Xsarah VTS).
  BATCH 7 (12-06, owner-approved 12-07): Hilux = Hylux (the Toyoter Hylux 2.8 D-4D), Land Rover = Lend
  Rover (as the Defunder), Discovery = Discoverer, Patrol = Patroll (the Nissun Patroll Y61 3.0 Di),
  405 Mi16 = 405 Mi16 (the Pugoat 405 Mi16), ZX = Zee-Ex (the Citrone Zee-Ex 16V), Mini Countryman =
  Minnie Countryman (the Minnie Countryman Cooped S ALL4), KamAZ = Kamass (the Kamass 4326), Unimog =
  Unimug, Mercedes = Mershady (the Mershady Unimug U1300 L). (The Strange Rover Classic was dropped:
  owner 12-07 "I don't want to repeat" the Range Rover.)
  IN THE ROSTER, RECORDED AS THEY ARE (no renames): Citroen = Citrone (the Citrone Saxo VTR, the
  Citrone Saxo Max), Tesla = Teslur (the Teslur Model Why), Seat = Seat (the Seat Ibeefa), Range
  Rover = Strange Rover, AEC Routemaster = AEC Routemonster, Scania = Scanyah (the Scanyah R-Series,
  its trailer), Rebellion = Rebelion (the Rebelion R13), the IC school bus = Skool Bus, the Toyoter
  TS010, the Toyoter Corolla BTCC, Audi A4 Avant = the Ordi A4 Avant, Quattro = Kwattro (the Ordi
  Sport Kwattro S1), WRX = WRZ (the Subaroo WRZ), M135i = Em135Aye (the BMV Em135Aye), the BMV E36
  Peak (the E36 hill climb car), the BMV M4 GT3, Chevelle = Shovelle (the Chevvy Shovelle SS 454),
  Cooper = Cooped (the Minnie Cooped S), Micra = Mikra (the Nissun Mikra R1), Silvia = Sylvya (the
  Nissun Sylvya S13 D), Fastrac = Fastrack (the JCBee Fastrack 8330), the Naffcar V8.
  BATCH 6 PART B (12-06): Dodge = Doge (OWNER-APPROVED 12-06: the Doge Chargah R/T). PROPOSED 12-06,
  owner to approve: Mustang = Mustung (the Fjord Mustung GT), Charger = Chargah, 350Z = 350Zed (the
  Nissun 350Zed), Supra = Soopra (the Toyoter Soopra Mk4 TT), Shogun = Showgun (the Mitsubushy
  Showgun DI-D), R8 = Arr8 (the Ordi Arr8 V10), GT-R = GT-Arr (the Nissun GT-Arr R35), M5 = Em5 (the
  BMV Em5 E39), S2000 = Ess2000 (the Honder Ess2000), Smart = Smurt and Roadster = Roadstar (the
  Smurt Roadstar).
  TRACKS: Thruxton = Thruston, Castle Combe = Castle Kum (renamed from Castle Cum, owner 11-08),
  Brands Hatch = Brands Snatch,
  Knockhill = Knobhill, Lydden Hill = Slidden Hill, Kielder = Killder, Daytona = Dieatona,
  Snetterton = Snotterton (owner 11-08), Donington Park = Dongington Park, Silverstone =
  Sillystone, Oulton Park = Oulton Pork (its Foster's layout = Frosters), Cadwell Park = Cadwallop
  Park, Mallory Park = Malarkey Park, Anglesey = Anglesleazy, Goodwood = Goodwoody, Croft =
  Croughed (owner 11-09), Spa-Francorchamps = Spa-Frankenchumps (owner's brief 11-09), Le Mans =
  Le Manky (its Mulsanne straight, the Hunaudieres, = the Mulsanity; owner's brief 11-09), Suzuka =
  Snoozuka (the brief 11-09, confirmed by the owner 11-10), Yas Marina = Yass Marina (the brief
  11-10, the name approved), Bathurst = Bathworst (approved 11-10), Monaco = Moanaco (TODO.md
  CHAMPIONSHIPS 11-09; built behind ?moanacovenue=1 11-11, to pass). Approved 11-10: the Race of
  Champions head-to-head event = HEAD-TO-HEADBUTT; its stadiums Wembley = Wobbly Stadium, Stade de
  France = Stade de Prance, the Bird's Nest = The Bird's Mess, Accor Stadium = Accordion Stadium,
  Esprit Arena = Dusseldork Arena; the old Wembley (the Empire Stadium, its stock car oval) = Old
  Wobbly; X Games = X Gayms (the owner's), L.A. Live = L.A. Lively, Holjes = Holy Jeez (owner 11-13),
  Croft RX = Croughed RX (owner 11-13: its own full-size level of the Croughed venue), Pembrey =
  Pembreezy (owner 11-13: Pembreezy Circuit and Pembreezy RX, one venue). Approved 11-22: Shelsley Walsh =
  Shelsley Squalls, Prescott = Prescot Free (the English hill climbs);
  Hockenheim = Hockenheem (the Hockenheimring GP layout, ?hockenheim=1; name proposed by worker
  CP 12-15, for the owner to confirm);
  Mugello = Mugellow (the Mugello GP circuit, ?mugello=1; name proposed by worker CQ 12-15, for the
  owner to confirm);
  Blyton = Blighty Park (the RX and the circuit, owner 11-22: kept); the outdoor
  Nitro-style RX track = Nitrous Nook; the head-to-head swap-over track = Crossover Cross.
  TOWNS (the countryside highway's exit signs, owner 11-14 "Pun them"): Goole = GHOULE, Scunthorpe =
  SKUNKTHORPE, Brigg = BRIGGADOON, Howden = HOWDY-DEN.
- No keys, tokens, tunnel URLs or process IDs in the repo. No itch.io push until the owner says so.
- The foreman may push to `main` once the change is proven (routine below).
- Keep the test server and the tunnel running.
- Check what tools and earlier work exist before building a new tool (`ls tools`, `git log --grep`,
  `TODO.md`, these notes); build a new one only for what is missing.
- Handovers only when the owner asks. Notes go here.
- Bigeon ideas and fixes go in the owner's idea file on the worker PC (SSH; see the owner's README).
- PERMISSION FIRST (owner 11-04: "always get permission first"): propose anything new and wait for
  the yes; a direct fix request or a default flip on a pass is fine. Stuck -> ask, nothing drastic.
- ONE AI, THE SAME EVERYWHERE (owner 11-04: "all ai behaves the same ... where possible"): one
  driver, one law, one set of numbers on circuits, stages and the highway; differences only from
  what it follows and each driver's traits.
- KEEP IT SIMPLE (owner 11-04: "just gotta keep it as simple as we can while avoiding behavioural
  issues"): an extra that does not measure better comes out. "It's ok for some crashes."
- AI RACECRAFT (owner 11-04): dodge and overtake first, brake when it must ("it should ideally
  avoid it not just brake ... although it should brake too if it needs to"); no queueing, no hard
  shoulder; half a car ahead owns the line; a car on the track has priority over one rejoining.
- RACE-TO-RACE VARIETY IS WANTED (owner 12-05: "it is just the noise of our system from its
  randomness. But that's a good thing because it means no two races will be the same, have loads
  of crashes or have no crashes"): a contact or incident difference inside the seed spread (Moanaco:
  36-106 contacts by seed, one setting) is not a fault to fix; judge AI changes on the thing they
  change, over enough seeds.
- EVERY CAR RELEASED ON THE SAME INSTANT, ON EVERY START (owner 12-05: "every car should be released
  at the same instant on all starts. Driver skill and stuff only matters after the start"): replaces
  the 11-21 per-driver reaction at a rolling green (game/greenrelease.ts, deleted 12-05): now the rule.
  The rolling grid is carried as one by the game (no car drives itself before the green);
  "ROLLING START" stays under the reds until the 3-2-1 (owner 12-05).
  The green step is driven by every car with its own controls (no pace hold, no tap brake).

## Decisions (owner)
- OWNER 12-17: Dakar mud patches pop on a zoom change - must follow the terrain's zoom-change fix; every track card shows its length where possible (some rally stages do not). Both on the TODO (credits low).
- OWNER 12-17: the longer-lasting tyre marks look right. Laid tracks must change the terrain and surface as a car would (built: the lazy wear replay). DAKAR LINE VARIETY: 20 AI should not all drive the exact same line; close and mostly overlapping is fine, but each driver picks its own line within the open ground (one AI rule from the ground's width, not per track); the laid tracks follow the same per-driver choice.
- TEST CENTRE TRAFFIC (owner 12-17): "it's fine" - no extra traffic sent near the player, random destinations stay; the road-layout fixes for 25-30 (west roundabout knot, Oak Close single exit, car park entrances) are optional, not needed now. ?tcperf: "much better" (pass asked).
- OWNER 12-17 MORNING: tyre marks may stay visible LONGER than the real fade if it is cheap (the laid/stored ones, so cars far ahead still show tracks); Dakar salt wear is fine as is; race tyres are ALWAYS offered in the shop - only the PRICE holds you back (no upgrade-level gate).
- TYRE TRACKS STEP 1 MEASURED (12-17, worker EP, measure only): the MAIN cause is the mark layer's 302 m CLAMP round the player (marks.ts stampWheel MARK_EXTENT): on levels bigger than the layer (ouninpohja, Dakar) painted tracks laid at load land 0-300 m and live AI marks far ahead are dropped (0 % of the road ahead marked at km 1-4); the 104-tile cap would not hold a whole Dakar stage either. Painted tracks all fade together 90-155 s after load. Dakar IS painted (LEVEL.stage), only clamped. Painted tracks never touch the wear map; live AI cars DO wear it at any distance. Real AI lines sit 0.2-0.3 m apart (tighter than the painted wander) with 2-5 m excursions. BUILD (steps 1-5): one global track store of world polylines with pass times, drawn when in view, aged per pass, replayed lazily into the wear map per region; recorded lines and circuit rubbering-in later.
- TYRE TRACKS AS ONE GLOBAL SYSTEM (owner 12-16, agreed): every car's tracks are kept as lines on the map (cheap), drawn when their part of the world is in view (every screen size), aged by when that car passed, faded oldest first at the normal rate; the cars already through a stage (and Dakar) are laid from recorded AI lines (data per stage); the cars on track lay live; circuits rubber in lap after lap. RUTS AND EVERY TERRAIN CHANGE FROM TYRES apply the same for every car, laid or live, as the player's own ("ruts should act the same"). First: confirm the causes (marks fade 90-154 s after laid, so painted tracks fade before you arrive; the mark layer lives only around you; Dakar gets none; laid tracks do not change the ground).
- TYRE TRACKS BUILT (?tracks, worker EQ, worker/tracks; ENGINE.md "TYRE TRACKS AS ONE SYSTEM"): off = exactly as before (worldhash 2f814c13... and simhash 5543fb6c... totals unchanged). On: ONE store of every car's wheel passes (world/trackline.ts: a point a metre, 16 bytes a point, indexed by marks tile; ~19 B a point with its chunks; cap 48 MB; a 30-car field through a 6.3 km Dakar stage is ~14 MB), marks tiles drawn from it when they come into view (marktrack.ts: each mark at the fade its own pass time has reached, today's AGED_* rates, oldest first; the tile cap now drops the farthest tile and the store redraws it), the cars through at load laid into it with their real pass times (no canvas painting; load 257 -> 143 ms ouninpohja, 348 -> 113 dakar-1, 382 -> 130 dakar-6, 472 -> 72 sweaty-lamb, cold, PC), live cars write to it at any distance (a mark beyond your 302 m reach is kept a point a metre and stroked only into tiles that exist), and the wear map replays each stored pass lazily per 61 m region within 300 m of you (world/trackwear.ts: recordWearPoint per wheel point, the wear clock moved 0.4 s per car, live passes never replayed): ~0.2-0.7 ms a call, 0.7 ms a region, worst call 1.9 ms (the first, with the scan). MEASURED (PC, ep-run, 5 AI): road ahead marked at km 1-6 0-0.8 -> 0.94-1.0 on ouninpohja / dakar-1 / dakar-6; a reset behind a far car 0 % -> 100 %; marks fade 85-135 s on the order the cars passed (not all at once); wear windows where earlier cars passed 0-1 changed cells at load -> 84-160 of 500 m (dakar-6 salt 150-165 of 166 cells: salt>dirt, some gravel, a few mud: the rule's own chances). Not replayed into the wear: the tyre (puddle clearing), tyre heat (60 C), slide counts. Painted tracks now fade by the cars' real ages: a car 5+ starts (30 s each) ahead has no visible marks left when you arrive (its wear stays): ask the owner if they should be kept longer.
- STORED MARKS LAST LONGER (12-17, worker ER, inside ?tracks; owner: marks may stay visible longer than the real fade if it is cheap): a kind of the store carries a STRETCH (marktrack.ts TARMAC_STRETCH 3, LOOSE_STRETCH 8; the AGED_* from / step times it): rubber on tarmac (COL.mark skid, the metal gouge) fades from 270 s in 12 s steps, gone at 450 s; a rut in loose ground (gravel, dirt, mud, sand, salt, snow, grass) from 720 s in 32 s steps, gone at 1200 s (real-world guide: ruts outlast rubber). One rule for every mark of the store - live ones too, near the player included (a live cell fading at the old rate would be drawn back whole when its tile was made again from the store, so the cells carry the stretch: marktiles.ts cellStretch). Store: chunk.goneAt / tile.goneAt replace lastT + one life. Off, stretch 1: nothing changes. MEASURED (PC, tools/scratch/er-run.mjs = eq-run + --minahead and per-car visibility, dakar-1 and ouninpohja, 29 AI asked, seed 5: 6 / 5 cars started before you and 10 / 11 home, 16 cars in the store at load; before = 643bd610): cars with their tracks visible at load, half or more / none: dakar-1 8 / 5 -> 16 / 0, ouninpohja 7 / 6 -> 16 / 0 (oldest car 476 s old); during the run 21 cars in the store, half-visible 8-11 -> 21, none-visible 9-12 -> 0; the road ahead of the player, mean alpha (0-255) and share marked: dakar-1 km 2 216 -> 252, km 4 (4692-5992 m) share 0.53 -> 1.0, km 6 (6023-6223 m) share 0 -> 1.0 (a 145 -> 250); ouninpohja km 1-3 mean alpha 188-237 -> 245-250, all marked in both (the cars still driving laid fresh marks). COST: store bytes, full field (~16-21 cars) over the whole stage, dakar-1 1.6 -> 9.7 MB at km 6 (before the sweep freed it), ouninpohja 2.2 -> 8.3 MB at km 3, refused 0; the field x stage length is the most it holds (19 B a point), ~20 % of the 48 MB cap; a tile made from the store ~0.4 -> 1.3-1.6 ms on dakar-1 (all its passes are visible now; ~1 s a tile in view), the per-frame tile pass 87 -> 106-147 us (+0.02-0.06 ms) on dakar-1, the same (74-84 us) on ouninpohja; the live write (2 us a mark) and the fade tick unchanged; heap +8 MB on ouninpohja, +2 on dakar-1. Off-path hashes: worldhash 2f814c13... and simhash 5543fbb6... unchanged (also with the tcperf pass).
- OWNER 12-16 (end of day) PASSED: tcfix, tclicence, lplates (+lroof), parkedsys, markcull, nostubs, leakends, aihandbrake, upvariety, startsound, rotary, nowhoosh, hockenheim, estonia, dakar456, turinigrade, softedge, saltwear, fluidsoak, names, racenum, resultspen. DROPPED: ?tcfault - ANY contact with another car is YOUR fault and fails (delete the switch and its code). DRIFT RECORDER (?driftrec): keep as a dev TOOL only, not part of the game (off the test list, never shown to players). TYRES NEVER CHANGE unless picked in the TYRE SHOP (no automatic series-tyre fitting in ?racegrip / ?buildlist; an upgrade may make a tyre FIT, never fit it). Still on test: tcmissions2, tcexaminer (the owner did not see the examiner box: it shows in MISSION 5, THE TEST), racegrip, buildlist. Far-car LOD + bay-planning spread + far decisions + markcull at the Test Centre: YES, build.
- PASS 12-16 END OF DAY [world][look] (worker EN, worker/bigpass; owner: 22 switches passed, tcfault dropped, driftrec a tool): tcfix, tclicence, lplates and lroof, parkedsys, markcull, nostubs, leakends, aihandbrake, upvariety, startsound, rotary, nowhoosh, hockenheim, estonia, dakar456, turinigrade (the test dial goes, the 0.35 climb stays), softedge, saltwear, fluidsoak, names, racenum and resultspen are the default; their switches, testlist entries and old paths are deleted (DAKAR_STAGES now holds all six stages; the old results table, the paint shop's number row, the class-by-level-numbers rule, the hub stub and the front-pair-only leak are gone). DROPPED ?tcfault with ALL its code (contactfault.ts, the closing-speed note in contact.ts, the shove window, the sheet NOTE, the learner back-off, the missionProgress fields learnerHits / lastContact): with it off the game is exactly as the off path was. ?driftrec is a dev TOOL: no testlist entry, nothing runs or shows without its switch (HEY-CLAUDE lists it under tools; ?soundtest is the other tool, the listening page, left as it is). KEPT gates: tcmissions2, tcexaminer, tcbusy, tcrules, buildlist, racegrip, driftrec, soundtest (tcexaminer and tcmissions2 no longer name parkedsys or tcfault). NEW DEFAULT HASHES: worldhash 2f814c13bc36e36397b16308f0272b8c5014b493650b35df48657a6bf211eb84 (was 42b39d11...), simhash 5543fbb6cb7f6508842afec347c29428b12ac80cd5054ee12fe5ea79278789bb UNCHANGED. PROOF: worldhash 105 -> 109 per-level lines (hockenheim, estonia, dakar-4, dakar-5, dakar-6 new; clean-tree base 4bddf18e gives 42b39d11...). BY SWITCH on the OLD code (4bddf18e, one switch on): hockenheim adds only its own line; estonia adds its line and also changes gen-forest-medium-mixed-1001 (cause not investigated: the level list grows by one); dakar456 adds dakar-4, dakar-5, dakar-6; saltwear (with dakar456) changes dakar-6 only; softedge changes 11 levels' ground patches (acropolis, condor, dakar-1, dakar-2, fafe, mexico, ouninpohja, safari, sardinia, whaanga, and dakar-5 / dakar-6 within the new three); parkedsys, markcull and fluidsoak change NO level line; the old code with all 22 on gives byte-identical per-level lines and the same total as the new default. simhash: the old code with aihandbrake, upvariety, parkedsys, leakends, fluidsoak each alone, and all of the passed switches together, gives the same 13 run lines and the same total as the clean base (the 13 runs have no hairpin, parked car, 10-level upgrade or fluid spill for them to change); NEW default (PC, 0a4e36ee): all 13 run lines identical to the clean base, total 5543fbb6... SAME. worldhash on the PC and the laptop agree (2f814c13..., with and without --highway 20). _fmload at 844x390 and 390x844: the plain link, hockenheim, estonia, dakar-4, dakar-5, dakar-6 and tcmap+tcmissions2+tcexaminer all 0 page errors. The world attribution ran on the laptop (node only) from the clean base tree extracted to the scratchpad, the sim attribution on the PC.
- OWNER 12-16 (late): ?tcbusy and ?tcrules PASSED ("the more traffic is better"). The phone dropped to about 40 fps at 100 %: lighten it now if it keeps all function (worker EL profiling first; the highway's kinematic far-car LOD is the lead idea).
- UPGRADING NEVER CHANGES A CAR'S CLASS (owner 12-16): in the Test garage a road car stays its road class however far it is upgraded, and a series build stays its build; which version the player picked is remembered, not read from the levels. F1 stubs: option B, nothing (?nostubs).
- OWNER 12-16 (night 2): ?mugello PASSED (driven). TEST CENTRE: junction RIGHT OF WAY now; the owner wants 20-30 learner cars on the level (?tcrules, worker EH). UPGRADES ARE NEVER LOCKED, in any mode (owner 12-16, corrected): Story does not stop upgrading either; in STORY ONLY, an event whose spec the car breaks has its LAUNCH button greyed, with CAR NOT TO SPEC in small red writing just above it. Test mode never greys launch for spec. F1 crash: stub axles seem to remain after the wheels go; check the engine can die on F1 and all cars (worker EJ).
- THE TEST, MADE REAL (owner 12-16 night): (1) THE EXAMINER speaks through the existing GUIDE / WALKTHROUGH box (not a new banner; the owner's one OK), a few seconds before each junction: "AT THE ROUNDABOUT, TAKE THE 2ND EXIT", "TURN LEFT AT THE END", and at the start "follow the road ahead and keep left unless I tell you otherwise". (2) REAL UK ROAD PAINT and layout at the Test Centre: lane arrows on junction approaches, give-way dashes, roundabout markings, keep-left bollards on islands - whatever is realistic for UK roads; no floating arrows. (3) REMOVE THE BLUE BOARDS. (4) KEEPING LEFT IS TESTED: over the centre line for over 1 s = a minor; the wrong side or the wrong way round a roundabout = a fail. Mission 2's card teaches it. (5) THE AI FOLLOWS THE SAME RULES: the left lane on roundabouts, give way to the right on entry, and JUNCTION RIGHT OF WAY (turning across the main road, the slip-road merge) - built now, one system for player judging and AI.
- OWNER 12-16 (night) PASSED: ?tcminimap, ?tyrerange, ?hwtracks (+ the edited drawings), ?crestsign. NOT YET: ?tcbusy ("still seemed low"), ?parkedsys (could not tell), ?aihandbrake (not seen yet), ?mugello gravel (not driven).
- PASS 12-16 NIGHT [sim][world][look] (worker EF, worker/pass1216b): tcminimap, tyrerange, hwtracks, crestsign and mugello (Mugellow venue + gravel traps) are the default; their switches, testlist entries, env lines (tyrerangecheck, laplengths) and old paths are deleted. Kept as switches: tcbusy, parkedsys, aihandbrake, tcmissions2, tcfault and every other. NEW DEFAULT HASHES: worldhash 42b39d11661ab93b13c3938a88acb516cc0e2ce19a816d3e05a88acc1408f256 (was d23093c0...), simhash 5543fbb6cb7f6508842afec347c29428b12ac80cd5054ee12fe5ea79278789bb (was e5d59330...). PROOF (PC): worldhash 104 -> 105 per-level lines; 28 levels differ and one is new (mugello); the 28 are the levels crestsign lays boards on (sweaty-lamb, killder, the stages, ouninpohja, acropolis, fafe, the WRC/Dakar stages, hill climbs, gen-forest...): the final code with only the board pass switched off gives all 104 old lines identical plus the new mugello line, so tyrerange, hwtracks, tcminimap add nothing to the world. simhash: 11 of 13 runs identical to the old default; gen-forest-medium-mixed-1001 and stage-sahara-sandpants differ from frame 30 in the loose-object count only (+10 and +6 = their 10 and 6 boards). tyrerange changes no sim run.
- OWNER 12-16 (evening): MONACO keeps its yachts (boats are scenery there; the no-vehicles art rule is for cars). Test Centre car parks must NOT fill every space (61 % at full is OK). JUNCTION RIGHT OF WAY at the Test Centre (turns across the main road, slip roads) so 12-14+ moving can work: FUTURE, not now. MISSION CONTACTS: the owner's leniency rule (hitting something fails) is read as YOUR hit: a learner driving into you does not fail you (?tcfault). One test page with one link: _listen/test/ (built from the testlist).
- TRACK ART RULES (owner 12-16): NO cars or vehicles in any track picture (stage or circuit art). ONE picture per track: the same track (its layouts, the stages of one rally, Turini 1+2) shares one; two different tracks never share. Wobbly (all Wembley tracks) = the Old Wobbly oval picture, not the stadium arch (Claude's reading). Track NAMES stay as they are for now (the long-name overflow waits). The TEST CENTRE must be on the track select (pass ?tcmap).
- OWNER 12-16: TEST CENTRE traffic at full is "not a lot": the top of the slider must be a genuinely busy site (?tcbusy). The MINIMAP at the Test Centre must show the site's roads, not the single lap line (?tcminimap).
- OWNER 12-16: ALL TRACKS counts the 15 highway roads too (?hwtracks). TYRES top end, owner left it to Claude ("whatever makes a good game"): the MISHLIN PILOT SPORTY must be clearly the fastest ROAD tyre on dry and wet tarmac (beyond run noise vs the A-Sport), keeps its slow wear; Tarmac Rally stays the rally pick; slicks still faster on a circuit.
- THUMBNAILS PASSED (owner 12-16): the pixel-art pictures (castle, Turini night, the simpler Dakar) and the track-shape mini line + free-roam arrows: "pass, do them all". ?thumbart becomes default. Every venue gets a picture in that style (simple, memorable, the vibe of the place); layouts of one venue share it (the mini line shows each layout), unless a layout is a different place or time. Batches shown to the owner as they land.
- OWNER 12-16 (late morning): PASSED - projtime, driftevent (qualifying + tandem), drift (the controller, the track, the AI as on the morning link = setting B), tctraffic, tcmissions (missions 1-4), conekerb, ghostdodge: make default. TYRES IN STORY: every tyre costs money; the stock tyre refit is cheap (about 30 quid). MISSIONS GET PROGRESSIVELY HARDER: 1 pull away and stop, 2 the lap, 3 the CONE SLALOM (cones only, no painted line; the card says weave through, then STOP IN A BOX - no reverse), 4 PARKING, 5 THE FULL TEST.
- TYRE RANGE (12-16, worker DW, ?tyrerange, src/tyrerange.ts; owner: "Tyres are okay. I like your ideas", "better range tyres should last slightly longer", "in story mode all tyres cost money; the free fun ones a low cost, like 30 quid"): the proposal as DATA in the one tyre table - Tyre.wearK (x the one wear rate, tyrewear.ts; absent = 1, so off is exact), prices stepped by tier, Pre-Spun 0 -> 30 (the stock refit), five brands (WANLEE, COOPA, HANKUK, YOKOHAMMER, MISHLIN: register in the BRANDS line) and ten tyres; the shop shows a WEARS line. Measured numbers in ENGINE.md TYRE RANGE. tools/tyrerangecheck.mjs walks the whole table (coverage + dominance). Story money does not exist yet: the prices are display only, as before.
- HIGHWAYS ARE TRACKS (owner 12-16): every scenery x road type of the highway is a track in the menu and its count (15 today), not one "Highway" entry.
- THREE SMALL ITEMS (owner 12-16, worker DU, branch worker/menufix2): (1) TEST CENTRE SETUP (?tctraffic): a level with `Level.learners` shows NO AI rows (no SOLO / VS AI, AI count, difficulty, AI cars, AI DRIVERS, laps, RX, ghost, pits) - `menu/setup.ts addRacingRows` is skipped - only a TRAFFIC slider (OFF .. 100 %, default 50 % = the level's own 4-7 moving), remembered as `profile.tcTraffic`, launched as `opts.learners`, `shared.learnerShare`, read by `startRoam(ctx, level, share)`: the moving range scaled by share / 0.5 (at least 1), none at 0 (the bay cars stay parked); weather, time of day, MISSIONS and GARAGE stay. (2) CREST SIGNS (?crestsign): the board is 0.6 of the chevron's size (`SIGN_SIZE_K`, render/crestsign.ts; 1.92 x 0.48 m; the loose object, mass, topple and sound unchanged) and a PAIR stands before each spot, one each side of the road at the same distance (first slide with both sides clear; failing that the old single, on the clear side); visibility rule (1 s), footprint test unchanged. (3) HIGHWAYS AS TRACKS (?hwtracks): the ENDLESS ROADS category counts 3 x 5 = 15 (`roadTrackCount`), each scenery card says 5 ROADS, its road list is headed CHOOSE A LAYOUT; the picker's path (roadpick.ts showRoadList -> setup with road + scenery) is unchanged. ALL TRACKS still counts the highway as its one level.
- OWNER 12-16 MORNING: THUMBNAILS - keep the Castle Kum and Turini night samples (simple, memorable); the Dakar one is cheesy and cheap: redo simpler; every track card also shows a TINY LINE OF THE TRACK'S SHAPE under the picture, right of the name/length text (no detail, just the line); show the 3 updated first. TEST CENTRE PRE-RACE MENU: never an AI option; only a TRAFFIC slider (quantity), like the highway. MISSIONS 1-4 OK; build MISSION 5 (the full test). CREST SIGNS slightly too big: smaller, ONE EITHER SIDE of the road as in real life. TYRES: build the proposal. Projected results / end table: better, realistic and balanced. Drift battles and drifting work. Speckle popping not seen this morning (parked).
- TEST CENTRE TRAFFIC (owner 12-15, restated): cars roam the WHOLE site at random, park anywhere, engine off, wait a random time; any parked car can wake; one parks -> another wakes after a while; never a loop or a race. FINISHING PASS = bug sweep then a MAJOR PERFORMANCE PASS (WRC stages slow); easy speed-ups taken along the way.
- LEVEL THUMBNAILS (owner 12-15): pixel-art pictures in our style with each track's vibe (unique, memorable, not exact), samples shown first, behind a switch.
  THUMBART SAMPLES (12-16, worker DP): three hand-made pictures, 96 x 60 art px drawn pixel by pixel from shapes in tools/thumbart (pixels.mjs canvas, one file a scene; build.mjs writes assets/thumbs/art/<id>.png at 3x = 288 x 180, and a 1x / 4x sheet; cardshots.mjs photographs the track-select cards): castle-cum (a castle, the circuit's ribbon behind it, a kerbed corner in front), turini-2 (a night hairpin road up a snowy mountain, a rally car with headlights), dakar-1 (sunrise over dunes, a lone truck and an acacia). menu/thumbfiles.ts reads those instead of the overhead thumbnail.
  THE THUMBNAIL PASS AS BUILT (12-16, worker DY): ?thumbart is the default (switch, FIX entry, testlist entry gone). The art list is DATA: assets/thumbs/art/index.json ({ of: level id -> picture id }) is written by `node tools/thumbart/build.mjs` from the scene files (castle / turini / dakar, then every tools/thumbart/scenes/*.mjs exporting PICTURES = { picture id: draw } and optionally ALSO = { picture id: [level id] }); a picture is named after one level and the layouts of that level's venue (Level.venue) share it, so two workers add pictures with no code edit (only their own scene file; index.json is generated: after a merge run build.mjs again). A level with no picture keeps its overhead thumbnail. `build.mjs sheet.png id,id` writes a contact sheet (2x, venue name under each). CIRCUIT PICTURES (worker DY, scenes/circuits-1..4.mjs, scenekit.mjs shares the parts): 36 venues, one picture each; test-track and slidden-hill are left to DZ.
- PASSED 12-15 (evening): wrclabel (WRC stages labelled WRC · COUNTRY) and stones2 (300 loose stones a km on every off-road stage) are the default. Estonia NOT passed (jumps not noticeable: crest signs first); softedge NOT passed (speckle popping on Dakar). SPECKLE POPPING INVESTIGATION (12-16, worker DL, no src change): measured on the PC with tools/scratch/dl-still.mjs (the camera still, moved whole device px, each picture against the last shifted by the move): speckle is FIXED TO THE WORLD - Dakar 1 mud 0.02 % of pixels changed a move (the 1 px tile seams only, 29 moves), Dakar 3 mud 0.016 %, Dakar 6 salt rim (the biggest ellipse, softedge squares) 0.01 %; the blend squares are built once per level from a seeded stream, drawn into tiles that are world-aligned, so no rebuild, chunk or cull re-rolls them. Zoom (dl-zoomshots.mjs, 18 zooms 1..0.3 at one mud spot): dark share 20.4-20.9 % at step 0, 21.5-22 % at steps -2/-3, mean luminance 98.8-99.2 throughout, edges a metre 2.1 -> 1.4 (finer detail lost far out): no jump. Stand-ins (dl-standin.mjs, real clock, CPU x4-x8, route driven 40-60 m/s): none on Dakar 1 and 6 at x4/x8 except Dakar 6 at x6 (25 frames on, 19 off, so not softedge); tile paint ms the same on and off (Dakar 6 5.3 vs 5.4 ms). The popping the owner saw was NOT reproduced as softedge-caused; the one engine behaviour that can pop a speckled ground field in is a tile not painted yet (bare floor until it lands), unchanged by softedge. Other speckle paths (not folded: they change worldhash with softedge off): world/blend.ts (sector change, road edge, zone edge, patch rim, all blendPatch squares), highway/gorge.ts speckle and highway/canyon.ts rock back (the same squares for streamed highway zones), world/groundfield.ts dither (Dakar cells), render/ground/prims.ts speckle (texture grain).
- PASS 12-16 (owner late morning; worker DV, worker/pass1216): projtime, driftevent, drift, tctraffic, tcmissions, conekerb and ghostdodge are the default, their switches, testlist entries and old paths deleted (also the old live-place loop, STAGE_DRIVEN_RATIO, the flat +-3 % driverSpread, coneCourse, the old reverse box and the floor-edge clamp). Kept: ?tcmap (the Test Centre level), ?driftrec (a tool), every other switch. The Test Centre setup is the traffic-slider version (worker DU) by default; the drift track Ebisoo is in laplengths. NEW DEFAULT HASHES: worldhash ca54ba4d6066f76790b17210974c61c4acbde53ea161aa90edc21f9dacb181d2 (was 12fe7d37...), simhash e5d593308a5e17ac3ee2926ff07ca88d1e6f2e5ae927d7294215583dc38c7026 (was d91abcde...). PROOF (PC): worldhash: 104 per-level lines identical, one new line (ebisoo, the drift track on the plain link); the old code with all seven switches ON gives exactly these two hashes. simhash by switch on the old code: ghostdodge alone moves 11 runs (thruston, castle-cum, brands-snatch, naffcar, knobhill, grass-track, knobhill-rx, gen-forest, highway-ai, highway-traffic, crash-thruston: the AI races, does not swerve); projtime alone the two stages (gen-forest, stage-sahara-sandpants, from frame 30: the AI start placement and its ratio); conekerb alone cones-lab; drift, driftevent, tctraffic, tcmissions together: simhash SAME (d91abcde...). Only gen-forest takes two (ghostdodge and projtime); the 13 runs now all differ from the old default for those reasons only.
- TRACK ART RULES BUILT + TEST CENTRE PASSED (12-16, worker EC, worker/artrules): (1) NO VEHICLE in any picture: the stage cars (4 set-stage looks, Turini 2 night car and its headlight beams, Sardinia, Safari, Acropolis, Corsica, Mexico, Japan, Croatia, Estonia, Condor, Whaanga, Shelsley, Prescot, Slidden Hill, Panzer, Castle Kum far car), Ouninpohja and Fafe flying cars, Ebisoo sliding car and smoke (now tyre-black drift lines and a tyre wall), the Test Centre car, the Test Track car, Monza red car, the Dongington jet, the Dakar convoy, the Moanaco yachts (boats count: the harbour is empty), the Panzer tank (now a concrete firing wall and a red range flag); the Lab had none. kit.car and scenekit.tinyCar are deleted. (2) ONE PICTURE PER TRACK: Wobbly Stadium and its SST use the Old Wobbly oval (arch picture deleted), turini-1 uses the Turini 2 night picture (day picture deleted), the four second set stages have their own pictures (scenes6.mjs: Pen-y-cowpatt stone bridge and cows, Mont Brakefade dusk lake and chapel, Brrrmeatballen aurora and red cabin, Wadi Dusty Bin rock arch and palms); tools/thumbart/onepicture.mjs (SAME_TRACK: Turini, Dakar, Wobbly, Knobhill; else venue; else the level) is run by build.mjs and tools/thumbcheck.mjs and fails when one picture serves two tracks (the old index failed it on the four stage pairs). (3) PASS ?tcmap and ?tcpark: the Test Centre is on the track select for everyone, FIX.tcmap, FIX.tcpark and their testlist entries deleted (?tcpark only acts on a level with Level.bays and only the Test Centre has bays). ?parkedsys STAYS gated: it also changes breakdowns, fuel stops and waiting police on every level. NEW DEFAULT HASHES: worldhash d23093c0b383014ee865a41b9f33cfb2f26df4bc6659f23357983ca41946d08f (was ca54ba4d...), the only difference one new line: testcentre 66e02a8ddfbacc6c (the other 102 lines identical, checked on the PC and the laptop); simhash e5d593308a5e17ac3ee2926ff07ca88d1e6f2e5ae927d7294215583dc38c7026 SAME (13 runs).
- PASS THE NEW CARS (12-15, owner: "Pass the new cars"; worker DH, worker/carpass): car batches 15, 16 and 17 and driftspec are the default, their 28 switches and the old paths deleted (gtrgt3 huragt3 vantgt3 astrabtcc i30btcc rs200gb cinqmaxi corsas1600; s13road s15 rx7 chaser skyline supradrift zdrift e46drift driftspec; twingo fiestar4 porch962 madza787 ordir10 tundratt torolocko jondear passattfr idr s800). The race rows stay reachable through the systems NOT passed (?buildlist, ?racegrip, ?upvariety); only the cars and rows are default. NEW DEFAULT HASHES (at the pass): worldhash 12fe7d379a061e1e310d71ee52022d9ae7609d913fc9f97af2e4f1aa4bc61763 UNCHANGED (per-level lines identical, 104 lines before and after); simhash d91abcdee9ef7dc4c3fe9d2749d356db2245a6101e55cebbdd55ee47883a1138 (was 5fe3c1e37dd7b4bd...). PROOF: per-run simhash lines before (bc6b0489) and after: 12 of 13 runs identical (thruston, castle-cum, brands-snatch, naffcar, knobhill, grass-track, knobhill-rx, gen-forest, stage-sahara-sandpants, highway-ai, crash-thruston, cones-lab); only highway-traffic differs (cc93c77db01883c7 -> c6c04d16dd335175, first difference frame 2910, traffic22, field delta: the new cars (Honder S800, Renolt Twingo, the batch 16 road cars) are in the UK traffic). A data dump of every car table (roster, classes, levels, tyres, paint, stats, looks, profiles, bits, doors; 393 exports) is byte-identical between the old all-28-ON state and the new default, except two functions that lost their gate (carlevels rallyBuildSpec, driftspec driftSpecOf). drift-s13 is the road Silvia S13 with its Drift Pro build.
- (earlier) DEFAULT HASHES after the 12-15 passes (turinirework, aiwide, wrclabel, stones2; at 2b3f1a73): worldhash 12fe7d379a061e1e310d71ee52022d9ae7609d913fc9f97af2e4f1aa4bc61763, simhash 5fe3c1e37dd7b4bdcb6172bf2d464e23cfbfb3d6a3428500537a81deb9f9f2c7 (stones2 changed every loose stage: forest objects 1321 -> 1611). Before stones2: worldhash 6ddbc6e6..., simhash 198ab54b....
- AI RACE EACH OTHER (owner 12-15): an AI pulls out or lifts only for a car CLOSE ahead that is CLEARLY SLOWER; otherwise it races (follows, passes on the racing logic). No straight-line swerves for cars far ahead or not in its path. Cornering lines, traffic weaving and stopped-car dodges stay.
- DRIFT EVENTS: NO LAP COUNT in the pre-race menu (owner 12-15; the format sets the runs, test mode too). The final is tandem battles after qualifying.
- PROJECTED TIMES AND DRAWS (owner 12-15): every projected or predicted AI time comes from THAT DRIVER'S SKILL (set by the difficulty, with a skill spread across every field), so times spread naturally; times should not coincide to the 1/10 s as a rule (one or two chance clashes are fine). An EXACT tie is a draw: between AI, ranked by a random (seeded) pick; if the PLAYER is in it, the player ranks above. DIFFICULTY BALANCE PASSED 12-15 (aiwide is the default).
- DRIFT AI LEARNS FROM THE OWNER (owner 12-15, drift round 6 approved): record the owner's drift runs (a trace per course metre: line, slip angle, speed, steer/throttle/handbrake) sent with the phone report; the AI TRACKS that profile with its own physics and controls (not a replay), with per-driver error tolerance and style offsets scaled by skill, so runs are realistic and varied. The owner's MISTAKE runs (spins, running wide, a slide getting away) are kept too: they are the AI's mistake patterns - how an error starts, moves and is caught or not; lower skill makes them more often, higher skill rarely but still.
- DRIFT ROUND 6 BUILT (12-15, worker DJ; ?drift, `GAINS.learn`, docs/specs/drift.md section 14, ENGINE.md): the owner's 16 Ebisoo traces are level data (`world/levels/driftprofile.ts`, built by `tools/driftprofile.mjs`: his line, slip, speed, handbrake places per 2 m, weighted by points; 7 mistake patterns: 3 over-rotation, 3 running wide, 1 handbrake held) and the one AI's slide controller TRACKS it with its own physics (`ai/driftLearn.ts`: tolerance and style by skill, mistakes drawn by skill and fed along his growth curves). Measured (PC, 3 seeds x 96 runs, d0-d4): finished 54/66/52/63/60 % -> 75/72/84/78/83 %, mean points of all runs 2.5/4.4/5.8/7.7/9.7 -> 5.0/6.7/9.3/9.8/13.2, drift share 5/6/8/8/9 % -> 7/8/10/10/10 %, angle points 1.8-2.7 -> 2.2-3.9: better in every column, but still about 10 % of the lap sliding against his 25-43 % and angle 3.9 against his 6-12 of 25 (the controller reaches part of the slip he asks at his speeds). `GAINS.lnHand` 1 / `lnAngle` 1 is the safer variant (points 18.7 at d4, share 6 %): OWNER TO CHOOSE how much finishing to trade for angle. No new switch (it is `?drift`'s AI); default hashes unchanged.
- THE HANDBRAKE IS AN ESSENTIAL AI TOOL (owner 12-15): rally drivers and drifters use it - a handbrake turn on hairpins too tight for the car at a sensible speed, a pull to start a drift, short pulls to add angle or tighten the line; physics-led and skill-timed, in the one AI, never by track type.
- THE AUTO BOX STAYS AS IT IS (owner 12-15): it holds the gear in a slide on purpose, so one button controls a drift; never change the auto-shift rules. The gear RATIOS are the real cars' and may be revisited later. No tyre-model change for drift: the AI must drift as the player does, modulating the throttle.
- UNFINISHED AI GET A PENALTY (owner 12-15 evening): a car that has not finished is projected AND given a penalty for not finishing, so a projection never flatters it; the live position during a stage must be right.
- PASS TURINIREWORK (12-15, owner: "Turini rework, I think, yes, that can pass"; worker DB): Col de Turnip 1 and 2 (turini-1, turini-2) are the default, the old one-stage `turini` and ?turiniprops are deleted. NEW DEFAULT HASHES: worldhash 6ddbc6e6df300ae42d4bba41e56642adeb8c5e598eb258452deaff1a0f6d0d0a (was b52a80c3...); simhash f92a864bf5a1a22971e99541dd965fdd14aff2690038ae873f52dfe4b6389943 UNCHANGED (none of its runs loads a Turini level). PROOF: per-level worldhash lines before (72e44523) and after: 96 levels vs 97, every line identical except `turini` (87a68a487e01fa28) replaced by `turini-1` (3d4b4f79fa49f630) and `turini-2` (0629fa7b066547d7). A saved last track `turini` falls back to test-track (menu/profile.ts); an old ghost best of Col de Turnip stays listed in the accolades.
- TEST CENTRE LENIENCY (owner 12-15): missions are judged like a real test, not exactly. The 30 mph limit fails only OVER 35 mph; 30-35 mph is an ADVISORY (a minor fault listed on the end sheet, no banner). FAILS: hitting another car or anything solid, completely botching a parking manoeuvre. Small slips are advisories, not fails. BUILT (12-16, worker DN, ?tcmissions; docs/specs/test-centre.md "the logic check", ENGINE.md "MISSION LENIENCY"): speed advisory over 30 mph, fail over 35 for more than 1 s; a HIT (5 km/h speed change or more) fails, a lighter touch, a brushed cone, a crooked or on-the-line park, a nose just over the stop line are ADVISORIES on the end sheet (amber, no banner); fails also: a cone toppled or shoved, across the next bay (0.4 of the car), a botched park (still 4 s half-in or 30 degrees off); a hit on a car standing still is not counted. Mission 4 REWORKED to one straight line: a white route line weaves five cones then through a coned box; reverse back in at the arrow. The old eight cones / three gates / box are not made with the switch.
- TEST CENTRE MISSIONS 2: THE ORDER AND THE TEST (owner 12-16, worker DX, ?tcmissions2 with ?tcmap; docs/specs/test-centre.md "the missions get harder", ENGINE.md "THE TEST AND THE HARDER ORDER"): the list is 1 pull away, 2 the lap, 3 THE CONE SLALOM (cones only, no painted route line, weave one side then the other, then drive forward and STOP IN A BOX, no reverse), 4 PARKING, 5 THE TEST (the examiner's 1.4 km route over the map: pull away, the zebra, the centre roundabout, the hill start, the east roundabout, a parallel park in Park Street, the zebra again, back to the office box). Mission ids are the mission's identity (tc3 stays parking, the slalom is tc6, the test tc5) and the number shown is its place in the list; the only save data is carsim.rulesSeen, so an old-order save needs no mapping (nothing is lost or wrongly seen). Majors fail at once (a hit, a cone knocked, RESET, over 35 mph for over 1 s, off the road over 2 s, a botched park); five minors fail it (each listed on the sheet). The speed rules use the owner's leniency (35 mph fail, 30 mph advisory per spell) in place of the spec's 80 / 50 km/h; the spec's 20 km/h zebra, 30 km/h roundabout entry and 1 m roll-back are kept. The way is shown by blue direction boards at each turn and the painted hill box and bay (no banner, no line). Not in this job: licence gating, the L-plate rule, the licence accolade. Off, the four missions are as before.
- TEST CENTRE: THE EXAMINER, UK PAINT, KEEPING LEFT (owner 12-16 night, worker EG, ?tcexaminer with ?tcmissions2; docs/specs/test-centre.md "the examiner, UK road paint and keeping left", ENGINE.md "THE EXAMINER AND KEEPING LEFT"): the examiner speaks through the walkthrough's own pane (no new banner; no dim, no buttons, the sim runs; placed clear of every HUD piece and as far from the car as it can be, the camera keeps the car from under it) a few seconds before each junction of the test and clears it when the junction is done; the blue boards are gone with the switch; the Test Centre gets UK paint (fork arrows on the ten T-junction approaches, give-way triangles, painted splitter islands with a keep-left bollard at each roundabout entry); keeping left is judged in the test from the road graph's keep-left side: the car's middle over the centre line for over 1 s = a minor per spell, the whole car on the wrong side for over 3 s or the wrong way round a roundabout for over 1.5 s = FAILED: YOU DROVE ON THE WRONG SIDE OF THE ROAD; not judged at junctions, under 1.5 m/s, reversing, on one-way roads (only their way), in a ?tcfault shove, and passing a parked or standing car in the lane (up to 8 s). Mission 2's card teaches it first. FOUND, NOT CHANGED (AI worker): ai/roadGraph.ts and ai/roadGates.ts roundOf read a circular lane as closed only when its first and last points are EXACTLY equal; the centre, east, west and mini roundabouts and one turning head differ by 1e-15, so the AI treats them as two-way roads.
- TEST CENTRE: A LEARNER WHO HITS YOU IS NOT YOUR FAULT - DROPPED 12-16 by the owner (any contact with another car is your fault; the switch and all its code are deleted) (owner rule "hitting another car or anything solid fails", read by the foreman 12-16 as "only YOUR hit counts"; worker EE, ?tcfault with ?tcmissions2; docs/specs/test-centre.md "at-fault contacts", ENGINE.md "AT-FAULT CONTACTS"): one rule for every mission, from the physics the game already has: you are at fault for a contact with a roaming learner only if you were moving toward it along the contact normal at 1 m/s (3.6 km/h) or more AND at least as fast as it was moving toward you (a tie is yours). A learner's hit on you is not a hit, a touch or a minor; the end sheet shows a NOTE ("A LEARNER HIT YOU - NOT YOUR FAULT"), no banner; that learner stops and backs off 2.5 s. Its knock-on effects do not fail you either: for min(3 s, 0.5 s + the hit's speed change / 5 m/s2) (about 1 s measured) the off-road, wheel-off, speed-spell, cone and car-you-are-pushed-into rules do not count, and a wheel-off spell that began in it is the shove's until you are back on; the NOTE says so. Parked cars, walls, cones and kerbs are always yours. Off, any car contact counts as before. Waiting for the owner's phone test: is a tie / a slow nose-in being yours right?
- OWNER 12-15 (evening): STEERING LOCK IS AN UPGRADE on the SUSPENSION ladder (real angle kits: knuckles, arms, tie rods), up to each car's own limit, never a mode rule; the AI KNOWS ITS DRIFT SCORE (once per bend vs its target: push when behind, safe when ahead; kept cheap). turinirework PASSED. Test Centre missions need a logic check (mission 4 could not be finished / was not understood). Difficulty spread on stages: the owner will test more before deciding.
- OWNER 12-15 (afternoon): AI PACE TARGET = within 10-20 % of a good player's time, on off-road stages and on tarmac (his Mikra R1 1:34.05 on Croatian Crumble beat the best AI by 37 s, about 40 %); the AI mostly loses it running wide and off the track in corners. UNFINISHED AI TIMES are PROJECTED FROM EACH CAR'S OWN RUN: time so far / share of the course covered = its finishing time (no shared cut-off time; 7 cars on exactly 2:21.35 was the bug). PHONE REPORTS must carry the car, the difficulty, the AI count and the results. A short rules file HEY-CLAUDE.md at the root (read first).
- OWNER 12-15 (morning): START SOUNDS DL1 (Saxo 1.1, CC0) for every PETROL engine, DL3 (Kia Carnival 2.9 diesel, CC0) for every DIESEL (by fuel); ROTARY voice A1 (made-1-rx7-road) for every rotary engine. STREET DRIFT is allowed: a lower-power drift series (AE86, S2000 ...). DRIVING TESTS HAVE NO TIME LIMIT: Test Centre missions never fail on time (the time is shown only). DRIFT EVENTS RUN LIKE REAL ONES, not by position: judged solo runs and tandem battles; the AI number sets the competitors, only 1-2 cars on track at a time. EVERY CAR HAS 3 COLOURS that each show (the Supra 2nd colour did nothing): built and PASSED 12-15 (default; tools/colouraudit.mjs in verify keeps it true for new cars). DRIFT EVENTS: solo qualifying first, then tandem battles (approved). UPGRADE VARIETY approved WITH: EVERY car takes ALL 10 levels of every upgrade and improves progressively at each, but only within its OWN limit (a per-car total gain from the real car; small old cars gain little, tuner icons a lot). So series entry must follow the car's actual spec at its build (power to weight etc.), not the level numbers, or a fully upgraded 126 would reach GT3. LIMIT = OWN LIMIT (owner pick): level 10 is that car fully built to its own real potential. RACE WEIGHT STAYS REAL (owner 12-15): at a race build's BODY level the car gains its roll cage / 4WD weight as the real one does (it may get heavier at that one level), then lightens again.
- UPGRADE VARIETY BUILT (12-15, worker CU, ?upvariety, docs/specs/upgrade-variety.md section 7; NOT merged): profiles in src/upgradeprofiles.ts (data), the step rule in upgradevariety.ts, series entry by spec in seriesspec.ts; all 10 levels on every car, level 10 = its own total gain (126 power x1.23, GT-Arr x2.2); a build enters a series by kW/t band + drive, the 126 reaches none and GT3 is reached by 13 cars. worldhash and simhash SAME with the switch off. Owner to phone-test (testlist upvariety) and tune the profile numbers.

- AI REALISM (12-13, owner): an AI fix must not remove all contact - some crashes and going off track are fine and realistic. Fix the unforced errors (the steering ringing, a plan that does not match the car), keep skill-based mistakes and racing contact.
- PRE-STORY SHAKE-DOWN (12-13, owner): (1) the AI driving fix (steering jitter, corner radius) is its own job behind its own switch; (2) measure Acropolis and Spikes Peak for Turini's over-steep hairpin flattening, whether a car can climb them, whether their weather ever brings snow/ice, and which season each runs in Story; (3) a lorry never collides with its own hitched trailer; a trailer that comes off acts as another object (discuss how); rolled cars / trailers collide as drawn (minor); EVERY loose object follows the weight rule (real two-body impulse by mass); (4) RX with 2 jokers: only matters if test mode can set it (else restrict test options, or fix if easy; Story never uses more than 1); an unfinished car's joker / finish time estimated from its skill and position; the rare audio.update throw fixed if easy (discuss if not); Killder's objects moving at load fixed; (5) crash / part / liquid sounds into the phone report: OVERNIGHT work; (6) AI driver names on results; the player's name in Settings (used for test mode and multiplayer) with a thorough swearing / slur / leetspeak filter; STORY asks for a name at its start (the story name); the studio name in the credits LATER, before publishing (remind then); (7) housekeeping (TODO tidy, stale entries, old folders) is part of overnight work; doubts go to the owner in the morning.
- THE ROAD AND STORY RULES (12-13, owner): AI parking comes BEFORE Story's driver-ed / licence stage (the AI shows how parking and proper driving are done); then Story level by level, then the championships (mostly rules: which car, limits), multiplayer after Story. Rep mostly builds but CAN drop for finishing completely last and some other occasional scenarios; restarting Story resets rep. Save codes are needed. Upgrades and the garage are built; how they work inside Story is still to define.
- CHAMPIONSHIPS (11-09, owner): F1, GT, BTCC (not DTM: the UK venues), WRC stages, Dakar, SST
  (Stadium Super Trucks) and rallycross; a decent set of tracks for each, not too many - tracks
  shared between championships where they can be (TODO.md CHAMPIONSHIPS). Cars after the tracks.
- ONE-SYSTEM CLEAN-UP (10-19, owner): every approved feature below is the only way the game does
  that job - the old paths and their `=0` switches are deleted (TODO.md lists the groups). What
  remain are test tools (`?night=`, `?rain=`, `?report=1`, `?skip=`, `?dpr=`, `?autopilot=`).
  The CPU ground was deleted too (10-19, owner: "do it and let me test"): WebGL2 is the ground.
- Ground drawn by the GPU (floor, zones, hill shading; fixed-density tiles for the rest), zoom hold
  with smooth moves, frame pacing, minimap (highway too), grippier grass, the Lab split: approved and
  default (10-15 / 10-16).
- Cars: look B, turned and scaled at screen resolution on the 2D screen canvas (`drawSharpCarLayers`),
  not strict pixel art; default since 10-16. Skid marks drawn on the screen
  canvas too (no quiver), and the joker lane on the minimap + RESET back onto it: default since 10-17. Ground tiles at their exact place on the GPU ground, so
  track edges hold still while zooming: default since 10-17. The pause menu's
  HUD list (each display piece on / off; controls never; tyre / damage OFF stays off when damaged):
  default since 10-17. Loading: the game as one bundled file from
  the test server and the menu thumbnails saved per version: default since 10-17 (`?bundle=0`); the tools (automation) always load the separate modules. The menu: no fly-in behind it, thumbnails
  painted while loading, long-grass blades stroked once (one palette shade off on ~0.2 % of
  long-grass pixels, owner accepted): default since 10-17. The long-grass textures
  painted while loading (the menu's ~125 ms frame): default since 10-17. Screen
  sharpness capped at 1.5 device px per CSS px (was 2): default since 10-17 (`?dpr=2` = old). The
  race start without the fly-in hand-over jolt: default since 10-17. Ground tile
  mipmaps built with the upload (no burst at a zoom-out): default since 10-18. All mud and
  thick mud freeze by the cover field's frost, driven or not: default since 10-18.
  Sand dents most easily (dry too, 45 cm floor), dry mud / thick mud dent at half the wet rate,
  a churned gravel puddle leaves dirt: default since 10-18. Gravel dents like
  sand but slower, both faster wet; frosty dry winters and ice melting at half
  snow's rate: default since 10-18. One cold-surface order (water over snow
  over ice; snow never on water; driven ice breaks to water), dry dirt -> mud
  1 in 4 and damp sand / gravel wear, tyre marks fading block by block, the track temp gauge
  and km/h-mph / C-F rows: default 10-18.
  Tyre-made covers drawn as the field's, tyres cooling toward a track / air mix with
  hot tyres clearing water / ice faster, water / ice / packed snow told apart: default 10-18.
  Pre-turned pixel art (RotSprite)
  was the alternative, not chosen.
- The A fixes (10-24, owner "all pass"): the sky's twilight colour only in its share of the dark
  and rain / snow easing in two stages; car light kept off bridge decks; every car held in its
  grid slot through a circuit's rolling start (ai/formation.ts); weather-only snow and ice
  (snow stages' road from their seed); damp ground a small grip loss with fewer, smaller
  puddles; locked wheels heating their tyres; dry gravel turning to sand when hot.
- Also 10-24 (owner: pass): PULLING AWAY only when you really lead; traffic eases onto its lane
  after a driven -> carried handover; punctures by what you hit (physics/punctures.ts table);
  short grass a pale striped lawn told apart from grass, grass with fine blades; the highway's
  street lights (one every 34 m, alternating sides, streamed with the road); a woken traffic car
  seated on the ground; the Sandbox keeps its sample puddles; melting snow / ice leaves its water
  (up to heavy rain's, the track damp while it melts); driven ice cracks (more grip, wears
  through faster, cracks spread a few metres). 10-25: reversing lights on every car (white
  lamps at the tail in reverse; at night a glow and a short dim beam; owner: "slightly bright"
  -> beam 0.25, glow 0.7 of a brake light's).
- Event lighting (10-25, owner "all pass", picks in TODO-DONE F): backlit boards (faint halo), marshal
  beacons, multi-coloured festoons on stands and rally fairy lights (following the road edge),
  the start gantry's light bar and start lights, pit lamps, caravan light spill (no windows:
  top-down), floodlights in tyre rings at the tightest corners, village street lights on
  generated stages; a knocked lamp settles - steady, or dies by how much light it lost.
- Also 10-25 (owner: pass): car lamps flicker after a hit, then work again or die by damage;
  wooden marshal huts that a hard hit smashes (pallets thrown, beacon out); hot brakes glow at
  night after several hard stops (handbrake: the rears), cold again on RESTART / RESET as the
  tyres; trees with a trunk-only solid, canopies over the cars and dark at night, leafy trees by
  the season and firs, snow from the weather. Bushes (10-25, owner: pass): square pixel clumps in
  their own greens that you drive through - heavy drag, a light dent, a puncture chance, leaves
  poking up over the cars - flattened to long grass; on rally stages, circuits, rallycross and
  the test levels.
- TypeScript conversion ON HOLD (owner 10-25): keep building in TypeScript, convert old .js later.
  A .js file a feature rewrites becomes .ts first, in its own commit proved SAME (damage.ts, 10-25);
  a .js file a feature only touches gets a one-line call into new .ts code.
- Car systems C (owner 10-25): integrate with the old systems and finish with ONE coherent system
  (punctures, grip, pull, drag, sparks, marks, water, smoke all extended, never duplicated).
  Answers: a burst goes flat in ~0.5 s, debris / nails / bush leak over 10-30 s; ~1 km flat to
  the rim; an overheated engine SEIZES (RESET mends); every car has both speedo lights; tyres
  squash progressively with pressure (mockup approved). A rim or a rolled body on hard ground
  may break it a grade (race tarmac -> tarmac -> broken).
- Binned 10-25 (owner: "park em : bin em"): the HUD text fix (no clear gain measured) and the
  GPU ground phase C (no phone gain). The 10-04 car feedback is out of date. Real ABS is wanted:
  the driving root fix (wheel spin as real state) is queued, plan first.
- Car systems C round 1 (10-25, owner: pass): punctures are leaks (a burst flat in ~0.5 s, debris /
  nails / bush over 10-30 s), tyres squash progressively by pressure, a flat reaches the rim by a
  rising chance (half by ~1 km), a rim or a rolled body on hard ground sparks and may break it a
  grade (race tarmac -> tarmac -> broken); no written PUNCTURE notice. Stingers (tyre spikes) on
  the Lab and Test Track. Highway hedges: one continuous line of bushes round every farm field.
  Also 10-25 (owner: all pass): sparks as pixel art on the screen canvas under the cars, glowing
  at night (no glow patch), while sliding AND crash rolling, behind the way the car moves, hard
  ground only; crash sparks from metal impacts at 25 mph+ (70 %, sprayed the way the car went
  in); brake glow orange -> red the hotter, outside the wheel, none while rolled; a lost wheel's
  tyre reads 0 C; wet trails per wheel; the Lab's flip ramp (an armco end) for testing rolls.
- Car systems C round 2 (10-25, owner: pass): engine heat - a thermostat holds ~88-90 C with a
  sound radiator on any day; a front hit cracks the radiator, power fades 115 -> 130 C, ~10 s at
  130 C (or no oil) SEIZES it (RESET mends; an AI resets); the speedo's thermometer and oil can;
  exhaust by throttle and cold, backfires, steam and engine smoke over the car. THE LEAK IS WATER
  (owner: "the same liquid" as the rain, behaving the same, more the worse the leak): it lands as
  the tyres' water in the wear cells, never a second water look.
- Oil, car systems C6 (10-25, owner: all pass): it ACTS LIKE WATER - one cover in the wear
  cells, whole cells, a third of the grip, black with a dark purple sheen and edges (pixel art),
  soaked up by loose ground, never dries; driven through it spreads a little the way the wheel
  went, water spreads it 50:50 a second; no oily tyres or oily marks (owner).
- Debris, car systems C7 (10-26, owner: all pass): a corner's hit of ~0.3 knocks off a bumper
  (one an end), wing or door panel in the car's paint; they stay, the oldest fading past 24;
  the car's own look keeps its dents (may revisit). Glass from cars with windows lies in the
  wear cells, glints with the view, swept by the first tyre (a puncture chance; 15 % of those
  a sudden pop). Oil that would spread spreads 75 %, wears away 25 % (10-26, owner: pass).
- Post hits, car systems C8 (10-26, owner: "=1 seems best"): a street light's post or a tree's
  trunk (not the floodlight pylons: a wide base) damages by the CLOSING speed, snap or bounce,
  in the spot it struck (physics/posthit.ts). Off centre 30 / 50 / 80 km/h = 0.21 / 0.54 / 1.00
  on that corner; lighter than a wall below ~70 km/h - picked over "never lighter than a wall"
  (=hard: 0.58 / 1.00 / 1.00). A post square on the nose cracks the radiator x1.5. No V dent.
- Armco dents, car systems C9 (10-26, owner: pass): a hit into an armco rail bows it back where it
  struck (world/armcodent.ts: up to 0.8 m, deeper per hit), a very hard one (~115 km/h square at
  the rail) tears a 4 m gap the car goes through; a bit softer than a wall (bounce 0.2, 0.9 of
  the damage). RESTART straightens them. The arena's edge fence is not armco here (left out).
  Paint scuffs / bent posts not done (owner: only if easy and worthwhile).
- Water dragged by the tyres (10-26, owner: pass): standing water driven through spreads as oil
  does - 25 % a pass, then 50:50 on into the next cell or used up (world/waterdrag.ts).
- Open wheels, car systems C10 (10-26, owner: pass): the F1 / F2's exposed wheels are boxes of
  their own (physics/openwheel.ts) - they hit cars, walls, armco, posts, trees and cones; wheel
  on wheel is a hard kick; a hit into a wheel rips it off by chance from 40 km/h (every time at
  80). Car systems C (C1-C10) is finished.
- Outer tyre walls (Grass Track, Stock Car): a fast car pushing through them is fine (owner
  10-25); they stay single rows of loose tyres.
- Order 10-25 (owner): bushes -> car systems C (when bushes pass) -> the wearcheck rewrite (when
  C passes).
- Not wanted / undone: the highway rebuild (cancelled 10-15), a fade at zoom steps, tiles tracing
  only their part of the ribbon (`?ribboncull`, undone 10-16), the WebGL cars (`?gpucars`, removed
  10-16), the menu recording (parked until after the graphics work).
- Order (10-17 night): the lean drawing plan is paused and today's default kept (the holds are
  Safari's, see Measured lessons). Off-screen AI at half rate: saved.
- Weather (10-18): approved and the default: the season / weather setup rows,
  changing weather, wet grip per surface, the wet look, puddles and snow from the weather (scenery
  water permanent), the cold freezing water; sliding wheels wear the ground twice.
  Tyre wear the default too (10-18, test open; RESTART = the set at the event's
  start, RESET keeps the race).
- Weather and tyres (10-18, owner "yes all"): approved - tyrefeel (tyres warm
  sooner and hold heat in their window, slides / spins / donuts wear 2-3x, hot slides more; cold
  slides no extra), ?morepuddles (more puddles than snow, half on the road, the racing line
  refills in the rain; snow unchanged), onepuddle (one puddle look: water tinted by its ground),
  packedwear (packed snow breaks into snow or ice 50:50), wettrail (wet tyre lines fade within
  10-50 m). Later (owner): T3 - tyres cool toward the air temperature, hot tyres clear water / ice
  faster.
- Cover field + winter logic (10-18, owner "all pass"): approved. Rain and snow build in small patches until they coat
  the track, heat dries / melts them
  back, all by weather and temperature, on every level (highway too); every level follows its
  weather (a snow stage may be played hot and melt; a desert snowed on). The level's own snow,
  ice, water and packed snow are field areas (start full, melt / dry); under them: the surface's
  own under, a road's tarmac, open snow ground's grass (owner: "depends on the track"; varied
  levels later). A normal track's settled start snow is about a quarter of the first try. The
  field is THE water / snow / ice system (the puddle sites, ?morepuddles, ?labweather and
  ?coverfield=0 deleted 10-18); scenery water stays permanent (freezes in the cold). Snow is drawn
  with opacity by depth (owner: keep).
- Weather (10-17): a season slider sets the chances of rain / snow / dry / hot / super hot, the
  temperature and the track condition; it can change mid-race; it must add no lag. One water
  system: the existing wet / puddle cover, extended, never a second one.
- Lighting (10-18): before the performance pass (that only if the owner complains); cost test
  first, then features one at a time. Light fixtures are solid; street lights knockable (nudge =
  wonk + flicker, hard hit = out by degrees, fallen = debris, mangled per hit); pools below a
  lamp; lamps and AI / traffic headlights follow the light level; the player's LIGHTS stay
  manual and do not switch anyone else's (10-18). The night
  layer cost nothing measurable on the phone (L1 passed). Full list in `TODO-DONE.md` F. LIGHTING.
- Time of day (10-18): ONE global game clock that holds for the story (runs while playing,
  saved); 1 game day = 1 real hour; a season = 7 game days; UK-like days with moon phases;
  a start-hour slider in TEST MODE only; the race behind the menu follows the global time and
  season. Lamps (every level, knock-downs) and the clock: approved 10-18 (owner "all pass").
  Light comes from where the lamp's body is (owner). THE NIGHT LAYER IS THE ONLY LIGHT (10-18):
  headlight beams (no picture beam by day: owner "onelight pass"), lamp pools with their warm
  tint (the pylon prop's own pool folded in: owner "it should all be on the new glow style"),
  the cars' lamp glows (a tint in the light map; owner: close is fine "so long as it's clear").
  The pause menu's gold alarm clock beside MUTE (the game time; glows after dark): 10-18.
  Their switches are deleted (the one-system clean-up).
- NOTHING CHANGED THAT THE OWNER HAS NOT ASKED FOR (owner 11-12: "don't change the ai let it run
  naturally let me test before changing anything I haven't asked for never do that always check"):
  a new level gets no AI tuning; measure what the AI does, report it, and ask before any fix.
  Car-to-car contact ignores height on jumps (contact.ts; bridges use crossing layers): left as
  is until the owner has tested and asks.
- No level fixes its own time or weather (owner 11-12: "all levels run on game time / tests
  forced time weather"): a level follows the global clock and weather; only TEST MODE forces them.
  A new level must read by day and at night. Level.eventHour is removed (The Bird's Mess had it).
- The ROC stadiums are enough (owner 11-12): Wobbly, Stade de Prance, The Bird's Mess; another only
  if the track is really special.
- Code (owner, 10-18): new modules are TypeScript (.ts); the remaining .js files are older.
- Mud (10-24, owner "all pass"): mud thickens only with water; a level's own mud and the
  highway's ploughed fields (random blocks) dry in the heat; worn dirt goes to mud less and to
  gravel more the hotter and drier (one rule by temperature, not the weather kind).
- itch.io: pushed 10-24 on the owner's say-so (recipe in docs/foreman-handover.md; page photos:
  tools/scratch/_itchshots.mjs + _itchcover.mjs, uploaded by hand on the edit page); push again
  only when the owner says.
- CIRCUITS ARE VENUES (11-07, owner): every level with a real counterpart at 1/2 of its real
  length (owner: "1/2 size ... about the right time for a lap"; 3/4 was tried: too big) with the
  13 m road, built like the real place - its roads, boundary, grandstands, pits,
  paddocks - from OpenStreetMap, cross-checked with other sources ("use the internet and check
  multiple places"). One venue per circuit: a layout is the list of road pieces it races, every
  layout shares the venue's scenery. Brands first, then each track the same way. Credit what is
  used (menu/credits.ts): OSM (ODbL) and traced Wikimedia maps (CC BY-SA) require it. A venue is
  SEALED as a real circuit is (owner: "the only way on n off circuits should be pits / access
  lanes", "not random gaps in barriers"): continuous Armco with smooth flared ends, tyres only in
  front of it behind traps, a catch fence (weaker than Armco) where spectators are, NEVER the black
  wire fence; bridges and tunnels as the real ones, roads joined up; keep the game's art style.
- A ROLLED CAR IS ITS OWN SHAPE (11-08, owner, on the roll mockup and the F1 + Micra test): drawn
  2D but in the real car's shape ("not a clear cube", "windscreens are angled"), 12 frames a turn
  ("the sweet spot") in shaded bands, a slight blur and whoosh lines over the car that fade with
  the spin; the livery's four colours, rims and details right in every frame; its damage carried.
  It rolls by its shape: round keeps rolling, sharp digs in; F1-like and wide cars almost never
  rest on a side; an open car rolling breaks up (wings, sidepods, wheels). Front-to-back roll and
  suspension rock were put aside ("ignore front roll and suspension rock").
- A VENUE IS AS REAL AS IT CAN BE (11-08, owner, on Castle Kum): its edge follows the real
  circuit's ("keep it like the real track where possible") - Armco where the real one has guard
  rail (OSM, aerial photos), the real tyre walls, a catch fence where spectators are - with the
  sealed-edge rules; and nothing the real place does not have ("keep them out if they're not
  there": no footbridge over a track that has none). Brands was built to the earlier default
  (Armco behind traps and before hazards, open run-off elsewhere).
- A VENUE'S HAND FINISH (11-07, owner: "maybe if needs hand finish to get clean road connections"):
  the rules build the venue; where the real map's joints cannot be made clean by rule (our
  game-sized garages over the real paddock road, a bridge's ramp landing on a junction), the spec's
  `finish` (game m) moves a building off a road, cuts a road back, drops one, or lays a road drawn
  by hand (one whose end is on a road's end carries it on). Fix rule bugs at the root first; the
  finish is for what is particular to the place. tools/venueplan.mjs draws the built venue as a
  plan on a metre grid (lanes numbered, portals, barriers) to read the joints off.
- A venue's map is placed with the game's wider road pushing the scenery back; between two
  stretches of road the ground is squeezed (the push easing to nothing halfway), never pushed
  both ways (it folded 8 m of map over between Brabham and Cooper: torn paddocks, kinked roads).
- Tunnel portals are solid to everything laid after them; a tunnel's road carries on the road that
  ends at its mouth (cut back to where the curve runs on smoothly), never loops round to it.
- BRIDGES AND TUNNELS ARE DRIVABLE LEVELS (owner OK 11-07, passed 11-08): a car changes level only through an END (a ramp's foot, a portal's open end); on one it
  meets only its walls, its deck, the cars on it - nothing on the ground, no marks, no lap. The
  ground meets the ends as solid (ramp walls + abutment, portal walls + lintel). A tunnel car is
  seen only in the open cuts, hidden under the ground (owner 11-08: "if it's hidden it's hidden" -
  no faint car). Its way has the terrain's shape: a bridge rises (a sin^2 arch, 2.5 % of its length),
  a tunnel dips - gentle enough to go light, not fly (no air to 90 km/h). A tunnel's mouth opens
  onto room to drive out, else its portal walks on (the Brands footpath tunnel runs on under Cooper
  Straight). Smoke goes under what is overhead (a deck, a canopy). A crossing has its OWN GROUND:
  the same wear cells and rules as any ground, filed far off the map (world/deckwear.ts) - what a
  car lets go of on it (radiator water, oil, glass) lands there, looks, grips and dries as anywhere
  (owner: "it should work like any other surface"), never on the track beneath. tools/
  crossingcheck.mjs drives
  each one both ways.
- "Straight Outta Swindon" is a reserved name for a future highway level (the test straight that
  used it was removed 10-17).

- HELD-THROTTLE START FREEZE (12-19, worker ET, TODO B1; ?tracks; world/trackline.ts, tools/scratch/et-freeze.mjs, et-fly.mjs): the owner's "hold the throttle off the line and the game freezes until I lift or 6-10 s" was a THROWN ERROR every sim step, not a cost. A wheel on the grid spins in place: its pass opens a chunk whose first point is pen-up (alpha 0), so `chunk.goneAt` stays 0 until the wheel has moved a metre (POINT_STEP_M) and laid a mark; `sweepTrackStore` (each fade tick) saw `clock >= goneAt`, freed the chunk and deleted its tile under the open pass, and the next point's `store.byTile.get(key)!.goneAt` threw `Cannot read properties of undefined (reading 'goneAt')` in `addPoint` (from stepTyreMarks, outside stepCarPhysics's try), every step while the wheel kept slipping: the frame threw before it drew, so the picture stood still (rAF kept running, 62 fps of nothing, work 3-5 ms) until the wheel stopped slipping or the pass ended. FIX: a chunk has `open` (set when opened, cleared by closeChunk) and the sweep leaves an open one; one line of logic, no switch (inside ?tracks only; tracks off nothing changes). MEASURED (PC, CPU x4, 844x390, the owner's link switches, throttle held 12 s from the first moving frame; frames that threw before drawing / their time / longest run, before -> after): Moanaco track-rwd 272 of 420 frames, 4.65 s, 4.65 s -> 0; Moanaco tapped 92 of 235, 1.53 s -> 0; Dakar 1 rally-4x4 372 of 443, 6.67 s, 5.98 s -> 0 (steps a frame hit 12 there); the hatch on Sweaty Lamb does not spin enough to trigger it (0 before). Without ?tracks no error (0 of 11 s). FLY-IN: the earlier cars' tracks are drawn when a tile is made (marktrack.ts drawStored): launch to 3 s after free, CPU x4, 5 AI: Sweaty Lamb 19 ms in 7 bursts (biggest 6 ms), Dakar 1 10 ms in 3 bursts (biggest 6 ms): no burst worth a preload. The fly-in's long frames (2.9 s Sweaty Lamb, 6.4 s Dakar 1 at x4) are the build under the loading screen: ai/line.ts smooth 2.0 / 3.9 s, the same with tracks off. NOT CHANGED, for the foreman: stepTyreMarks (game/sim.ts) is outside the try of stepCarPhysics, so any error in the marks code stops the frame's draw; a catch there would make a bug cost one step, not the picture.
## Measured lessons

- TRAFFIC THAT STANDS STUCK (12-08, ai/trafficStep.ts goneStuck, tools/scratch/_trafficgone.mjs): the old rule took a car off the road after 6 s under 1 m/s, in view or not (a slightly damaged car that ran onto the verge was put back, visibly: 5 of 5 natural removals in 120 s were on screen). Now a car is deleted (its slot parked; the spawner places a new one off screen) only out of view, and only if stopped 10 s or badly damaged (damage.ts tooInjured, or a wreck) and stopped 3 s inside the carriageway: 0 of 5 on screen, the live count unchanged (30.1 against 30.3).
- NO STOCK LEVEL IS 10 (owner 12-01, again 12-08 for the F1 teams): tools/levelcheck.mjs, a part of `npm run verify`, fails on any roster car's stock level, or any row of the F1 spread table, outside 1-9 (shown to fail on a reintroduced 10).
- THE F1 TEAMS' SPREAD (passed 12-08, owner: "I trust that it will be accurate ... different cars having slightly different tuning, that's a natural spread ... pass for now"; SPREAD_SCALE stays 1, "leave it"; src/newcars16.ts, tools/f1pace.mjs): the lap driver (tools/
  lapdriver.mjs, Thruston) takes its corner speeds from the grip alone: power and downforce do not show
  in its laps (+5 % power 0.017 s, +15 % downforce 0.000 s; +1 % grip 0.40 s, a gear change 0.25 -> 0.44 s
  0.22 s), top speed and 0-100 hardly move with 2-4 % of power (328 against 325 km/h). So the laps follow
  body, suspension and the gearbox; the engine is real but only shows in a race on the straights.
- A ROLLING START'S WAIT AND ITS TRAILERS (passed 12-08, game/rollpreroll.ts, game/rollbend.ts; MEASURED
  tools/scratch/_rollprobe.mjs, tools/rollstart2check.mjs): shown to GO was 13 s on an oval (the
  fly-in 1.9 s, then 8 s of ROLLING START while the formation marker climbs 0 to 16 m/s, then the
  3-2-1) and 12.5 s on the highway. The highway's flying start put the tractor at 25 m/s beside a
  trailer at rest: the pin broke on step 1 for every trailer type (11-24 MN, a 2-3 m/s jump in the cab
  in one frame). Now the formation is stepped ahead under the loading cover by the sim's own step
  (+0.4-1.0 s of cover at x1, +5.9 s at x4: the steps cost 4x), the trailer lined up at the cab's speed
  on the first placement, the sim runs on through the fly-in and the 3-2-1 begins 0.2 s after it
  lands: shown to GO 5.2-5.4 s. THE BEND (game/rollbend.ts): the formation carried lorries round the
  oval's last bend at 16 m/s (0.8 g across at the trailer, 1.3-1.9x its tip point) and every trailer
  type rolled over (7-10 s in, switch or no switch). The marker's speed is now capped through each
  bend so no body in the field passes 60 % of its tip point (physics/tip.ts tipPoint; the trailer's
  0.45 g), eased in and out at the 2.5 m/s2 build-up; the green stays on the line and is later
  (the pre-roll starts that much earlier under the cover, shown to GO still 5.2 s). Peak share of the tip
  point reached 0.15-0.71 over five levels and five trailer types, 0 rollovers, 0 broken pins; a car-only
  field has no table and keeps its curve.
- THE LOADING PAGE ASKS FOR THE TAP (passed 12-08, game/tapstart.ts): TAP TO START is the menu's
  own button in the boot bar's place (no layout shift: tools/tapstart2check.mjs), the page stays up
  as the cover until 2 race frames are drawn after the tap, then fades 450 ms on the compositor
  (frames, not wall time). Its first long task is hidden; at CPU x4 the race keeps running 100-300 ms
  frames for ~2 s and a few show under the fade, so waiting for "smooth" frames only added 3 s.
- A CACHE MUST HOLD WHAT ITS WARM-UP FILLS (11-12): the texture cache kept 24, the idle warm-up
  painted all 27 surfaces, so each one it painted evicted one it had painted and it never ended -
  a texture repainted (and uploaded to the GPU again) every 60 ms all session, on every level and
  the menu: 19% of the main thread at CPU x4, and the frames pushed past the refresh (Spa 20 AI
  with the AI culled: frame median 34.7 -> 18.1 ms once fixed). Size a cache from the table it
  caches (render/ground.ts), and profile a few seconds AFTER a load, not only the load.
- WHAT A FULL GRID COSTS IS ITS DRAWING (11-12): 20 AI at CPU x4 - their driving outside the
  profile's top 40, their cars' pictures (each repainted each frame, the ones off the view too)
  48% of the loop. Profile before naming the cost.
- A CANVAS READ BACK STALLS AND CAN RASTERISE DIFFERENTLY (11-08): getImageData waits for all the
  drawing queued before it (the crash bench's re-dented cars: 22 % of the impact's CPU - read a
  sprite once, render/spritepixels.ts). Chrome keeps a canvas's drawing as a list and rasterises
  it by the canvas's mode when read: a canvas's own FIRST read back can differ from its second (a
  fractional clearRect's soft edge). Prove pictures by drawing a copy onto a canvas of its own and
  reading that (tools/scratch/_spritework.mjs).
- THE CRASH BENCH'S COST IS IN THE IMPACT'S FIRST SECONDS (11-08): ~950 thrown tyres all moving,
  and drawing as heavy as the physics (the dented cars, not the loose objects). A slow frame takes
  up to MAX_STEPS steps the next, so sim and draw feed each other: read sim and draw per frame
  (tools/scratch/_benchreport.mjs + &report=1), not one total.
- A LEVEL BUILT ON FIRST USE HAS NO TRACK UNTIL setLevel (11-08): tools/renderhash.mjs picked
  circuits by "has a subtrack" and silently dropped Brands from every pixel check after it went
  lazy. Pick levels by what they are (a _build without a stage gen is a circuit), or build them.
- TWO WORKERS, ONE TOOL PORT (11-10): every browser tool's server (tools/lib/browser.mjs) takes
  CHECK_PORT, 8090 by default, and a tool that finds the port taken talks to whichever server is
  there - another worktree's, serving other code (a FINISH row "missing" was the helper's build).
  Each worker its own CHECK_PORT (the foreman 8121+, the venue helper 8090-8110), and before
  stopping a server by PID, read its PARENT: the foreman stopped the helper's renderhash server
  taking it for an orphan of its own.
- A RED CI RUN IS A BUG UNTIL SHOWN OTHERWISE (11-08): the renderhash jobs failed for a day as a
  "tool failure" (reading 'mass') - it was the game: a torn-off driven wheel threw a drive shaft
  with no loose-object entry and the sim step threw. tools/partcheck.mjs now walks every car's
  every part; add a part kind and its DEBRIS entry in the same change.
- RENDERHASH COMPARES LIKE WITH LIKE (10-24): a level's hash depends on which levels ran before
  it in the same page - a --only list against a reference saved by --shard reads DIFFERENT on
  every level with no code change. Prove a change by running the SAME list (same --only or
  same --shard) on main and on the change, or against a reference saved with that list.
- The owner's iPhone 17 Pro Max (Safari, often the home-screen app) is the yardstick, not the laptop.
  Our JS takes ~4 ms of a 16.7 ms frame there: the phone is not CPU-bound. Laptop numbers at CPU x4
  overstate our cost; use them for A/B only, never as the reason for a change the owner will feel.
- GPU work helps visual problems (texture flicker at zoom), not speed on the phone - and it costs
  smoothness there: the WebGL ground under the 2D canvas made Safari hold 48-78 frames in 15 s at
  Castle Kum's corners, the CPU ground 9, the original build 0. Every new look is a per-frame cost
  for Safari: prove each with a held-frame recording before it becomes the default.
- The held frames are Safari's way of showing the page: the same default build in DuckDuckGo
  (iOS WebKit too) showed the owner no holds while a Safari tab held 42 in 10 s (10-17). The
  lean drawing only brought Safari to the original's level (0.3-0.6 a second). Test a Safari
  look in the home-screen app too before blaming our drawing.
- Never copy pixels between the 2D canvas and WebGL every frame: uploading the art buffer each frame
  took the phone's draw time from 3 to 7-8 ms and juddered.
- Felt judder comes and goes on the same build (two Castle Kum runs, same link: "juddery" and "fine",
  both ~0.4 % slow frames). One rough run is a reason for a back-to-back A/B, not proof.
- Safari rounds rAF timestamps to whole ms: frame pacing (`game/pacing.ts`) fixed the constant shake.
- The 136 m highway hitch was the skid-mark layer re-centring (26 MB copy); it now wraps.
- `preserveDrawingBuffer: true` on the WebGL canvas is needed on the iPhone (fewer slow frames).
- Held frames are invisible to rAF: an owner screen recording showed Safari holding ~6 frames a
  second at Castle Kum's corners while every rAF and physics step was on time. Count held frames in a
  recording (frames identical to the one before while things move), and count drawing work with
  tools/drawload.mjs; frame times alone cannot see this.
- In the recording counter (motion.html, frames shrunk to 220 px) the ground moves ~1.3 px a
  frame: its "1.5x / 0.5x step" counts are matching noise, not judder. Trust held frames only.
- The phone report's physics steps: 2 a frame on 97-99 % of race frames (lean, 10-17): the game
  moves evenly; what remains is how Safari shows it.
- Screen pixels cost frames on the iPhone even with our JS at 2-3 ms: sharpness 1.5 vs 2 halved
  the dropped frames in back-to-back races (4.5 vs 8.4 a minute); the owner saw no blur.
- Chrome's canvas picks its anti-aliasing method by a path's point count: clipping a path changes a
  few edge pixels, so "same shapes" is not "same pixels".
- Canvas 2D drawing is deferred until read: a getImageData / upload cost in a profile is often the
  painting itself.
- A CPU-backed texture pattern-filled onto a GPU-backed canvas is moved on every fill.
- Changing the sharpness (dpr) moves every zoom where the GPU ground changes method (1 screen px
  per tile px / texel): 1.5 put it at zoom ~0.5, mid speed, where a mipmap burst sat. Check
  zoom thresholds after any dpr / PPM change (tools/scratch/_zoomswitch.mjs).
- Track edges jiggled only while the zoom moved: tiles placed on whole art pixels under a GPU
  ground that zooms smoothly (up to 1.5 device px a frame). Measure motion against a control.
- The tyre marks quiver: the marks layer (4.2 px/m) is stretched ~3.6x nearest into the art grid each
  frame, so a mark pixel is 3 or 4 art px wide by camera position; now drawn on the screen canvas.
- Laptop frame numbers swing with the machine (Brands work median 20 ms one hour, 38 ms the next,
  main included): only compare A/B runs made back to back.
- The phone in Safari (tab or home screen) has 1-5 % off-beat frames (early or late) in every mode;
  a screen recording shows them as a frame held twice. Not our code (2-3 ms a frame): do not chase
  them as a menu or race problem without a back-to-back A/B.
- The test server sends the game as ~160 modules, never cached: over the tunnel that is seconds
  of load before our code runs; the bundle (one file, the default) fixed it. Measure the
  phone's load with `loadMs` (`phonereport` prints it).
- iOS LOW POWER MODE (and a hot phone, e.g. charging hard) caps Safari at 30 fps: every frame
  33 ms, the menu too, our JS 2-6 ms (10-18, felt as "major lag" and the ground painting falling
  behind). `phonereport` flags such a run (CAPPED AT ~30 fps); ask about it before chasing.
- `?report=1` records without drawing the meter graph (`?meter=1` shows it). It records the
  menu too: `phonereport` prints a MENU run (frame times, ignored taps, slowest tap handler).

- simhash / renderhash run the BROWSER game (main.ts applies the settings): prove an old path with
  RAC3R_QUERY=<switch>=0, never a node wrapper that sets a module flag (main.ts overrides it).
- The cover field costs ~nothing on the laptop GPU (Castle Kum race 54.2 vs 55.5 fps, a snow stage
  under a full coat 60): one full-screen pass reading one texel a pixel (rim reads only near
  patch edges); the catch is computed per 8 m chunk on the CPU within 2 ms a frame.

- renderhash draws the CPU ground (?gpupaint=0): it does not cover the GPU field shader
  (render/glfield.ts) - photograph GPU look changes and check page errors. tools/uicheck.mjs reads
  the HUD layout before a frame draws the tyre diagram: tools/scratch/_hudoverlap.mjs draws frames.
- The cover field, mud frost, mark fade and HUD gauge cost the phone nothing measurable (Castle
  Cum in snow, 10-18: 0.10 % slow frames).
- CI runners have no GPU: the WebGL2 ground runs in SwiftShader, 3-6 min a level for renderhash
  and the menu / guide checks several times slower than the laptop. Fixed sleeps time out there:
  wait for the condition. renderhash runs as 12 parallel shards (`--shard k/12`; 4 ran into the
  60 min job limit with the world circuits, 11-10, and 8 with The Bird's Mess, 11-12). Main's pixel
  reference is rendered once when main moves (renderref.yml) and kept in the Actions cache; a
  branch's shard reuses it (owner 11-12: "50 mins seems excessive"), rendering its base itself only
  when there is none yet or the branch changed tools/renderhash.mjs.
- framecheck numbers from before the live-race fix were DRAW-ONLY: a tap never started the race,
  so it timed a frozen grid (no sim steps, no AI moving). It now starts the race with a key press
  and prints the sim steps and AI moving; a run whose sim never stepped fails. CPU=1 for x1.
- framecheck A/B: alternate the order (on, off, on, off). The first run after a pause painted 3x
  the tiles (385 vs 120) whichever side it was.
- Wear cells cost per cell where code walks them all (pruneWear each highway rebuild, the worn
  tiles' painter per tile): ~3 000 on a circuit measured nothing; ~15 000 (the highway's ploughed
  fields) is why fields dry in blocks, not cells.

- The tiles' palette is built from SURFACE_ART (render/tilesPalette.ts): a new look's colours
  move other pixels' nearest-colour snap. While under test, add them only with the switch on.
- DRAWING NEVER USES Math.random (10-25): the tools seed ONE Math.random for the page, so a look
  that drew from it (marbles in marks.ts, sparks, puffs) shifted every later dice roll of the
  physics and simhash read a look change as a race change. Looks use render/shared.ts fxRandom.
- Short-lived chips fade over their own life (render/particles.ts): by seconds left a spark
  (< 0.4 s) was never more than 40 % opaque - sparks existed but could not be seen.
- tools/framecheck.mjs does NOT drive the highway (its autodriver leaves the car parked there):
  A/B the highway with tools/scratch/_hwframes.mjs (the autopilot, CPU x4) instead.
- Odds rolled per wear cell scale with area (square bushes: the same per-cell puncture chance
  went 13 % -> 23 % of bushes vs round ones). Re-measure after any change of shape or size.

- AI COST IS LINEAR (11-03): ~0.15 ms a car a physics step on the laptop (ground reads, physics,
  the driver's thinking about a third each; car-to-car checks small). A "jump" read from one
  smoothed sample (game.simMs) on a flat-out laptop was the CATCH-UP LOOP (MAX_STEPS 12 steps a
  late frame) - read steps a frame and ms a step (tools/scratch/_aiprof.mjs), not one reading.
  The owner's phone holds 20 AI at sim 2 / draw 2 ms a frame.
- A page that jumps back to the menu on the phone is the BROWSER reloading the tab (the report
  shows a fresh page) - the game never reloads itself. Check memory at the phone's size
  (tools/scratch/_memprobe.mjs: live canvases + JS heap, page errors with their stacks).
- "It isn't happening" can be "it isn't DRAWN" (11-04): every leak and spill was in the wear
  cells and slippery, but the cover field's draw returned early on a dry day. Check the cells
  (tools/scratch/_leakwatch.mjs) AND a photo (_leakshot.mjs) before touching the sim.

- AI FIELD AND GHOST RUNS ARE NOT DETERMINISTIC (11-04): the same settings gave 3.2 / 4.9 s on an oil
  patch, 88 / 116 incidents. One run a side is noise: 9+ runs (3 circuits x 3 seeds) before
  believing a change, and a targeted tool for the behaviour itself (_stopcar, _rejoin, _icestart).
  tools/weavecheck.mjs IS deterministic (11-04: 13, 13, 13 on reruns): a change in its count is
  real. _reartest.mjs is not.
- FOLLOWING MUST READ THE CAR AHEAD'S BRAKING (11-04): it assumed the car ahead slows as the AI
  itself would there, so behind an early braker (a careful player) it arrived 4.3 m/s too fast.
- A FORMATION KEEPS STATION ON THE POLE'S SPEED, not the pace (11-04): from a standstill a
  stronger engine at the same throttle ran 4.5 m into the next slot.
- The loose-object STEP-ROUND is for small round things: a long ground patch (oil, glass) is not one
  obstacle, nor one per cell - every way tried put the field on the oil more (TODO-DONE 11-04).
- A ZONE'S EDGE IS BLENDED ~6 M EACH WAY (world/blend.ts), and an outlined zone's along its BOX, not
  its outline (11-08): Dieatona's skull as zones (2 m eyes) drew as a pale blob. A small pattern
  on the ground is authored PATCHES (crisp squares: VenueSpec.mown), not zones.
- A LAKE OF OVERLAPPING ELLIPSES SCALLOPS its shore ~9 % of its depth between slices (11-08): lay
  it as turned rectangles (world/venueoval.ts), finer on a small pond; trim a slice at a road
  rather than drop it (whole slices dropped left 40 m gaps in Lake Lloyd).
- WORLDHASH WITH A LEVEL SWITCH ON SHOWS LATER RALLY / RX LEVELS DIFFERENT (11-09): the rally tape's
  run ids come from one counter across every level built (world/load.ts tapeId), so a level with
  more or fewer tape runs shifts the ids of every stage and rx level after it. Compare their cones
  without the tape id before calling it a change (Knobhill venue: the same, ids apart).
- A PASS THAT CHANGES WHAT MAIN DOES (a level shown, the race or the pictures moved: 11-14 Holy
  Jeez, the front tyre heat) fails CI's hashes against main ONCE. TAG the commit [world] / [sim] /
  [look] (.github/workflows/checks.yml: a tagged hash is reported, not failed), and prove it the
  switch's own way: the old code WITH the switch against the new code plain, SAME. Switches reach
  the browser tools through RAC3R_QUERY (`RAC3R_QUERY=frontheat=1`), not an env NAME=1.
- aidrivecheck counts a car on the joker lane as off (it is off the lap's road): JOKERROAD=1 counts
  it as road, to see a rallycross level's real offs.
- A VENUE'S START IS THE MAP'S POINT NEAREST spec.start (11-09): a straight the map draws as its two
  ends put Donington's line 111 m away, on the Melbourne Loop. spec.startOnLine takes the spot's
  foot on the line (Brands starts 18.6 real m from its nearest point too - left as approved).
- A NaN OR INFINITE POINT IN A ROAD RUNS resample() FOREVER (11-09): Silverstone's Wing pit lane,
  measured beyond the road's lookup inside Club, came out at Infinity and the next resample filled
  2 GB. A venue that runs out of memory: look for non-finite points first (spec.pitCuts lays such
  a stretch as mapped).
- TWO STRETCHES NEED 36 REAL M BETWEEN CENTRES FOR A BARRIER BETWEEN at 1/2 scale (11-09): the game
  road is 13 m, the edge keeps a barrier 2.5 m off each road. Lydden's Devil's Elbow ran 26 m from
  the gravel run and North Bend's legs 31 m apart: the roads touched, a car could cut half the lap.
  Measure the closest stretches of each layout (any two points over 60 lap m apart) and warp them
  apart (spec.warps); a lane beside the lap (a start straight) is held off it instead.
- resample() SPLITS EACH SEGMENT ON ITS OWN (11-09, owner on Sillystone: "sloppy place over lapping
  tyres"): a 1 m segment at 0.95 gives two points 0.5 m apart, so the tyre rows in front of the
  eased Armco (1 m points) stood twice as close as laid, on one another, at every venue. A row of
  things spaced by their size is laid with evenly() (the spacing carried round corners). The same
  round found a mapped tyre wall laid again over the edge's own two rows (three deep at
  Dongington), crossed closing rows where two pieces fork, an Armco zig-zag (a rim notch by a
  trap), Knobhill's joker bales at Infinity (a joker point past the lap's lookup reach) and a
  marshal hut's corner on a kerb. venueaudit counts tyres on tyres / barriers / kerbs, props on
  kerbs, loose objects at no place and barriers folding back; world/venue.ts tidyLoose drops any
  left (the first laid kept).
- A CAR COMING AT YOU IS NOT A STOPPED CAR (11-09, ?passcare=1): the gap picker scored a line's
  free road as the gap to the car on it, so on a two-way road a lane with a car 150 m off at a
  55 m/s closing speed looked as free as an empty one; the free road to it is what you cover before
  you meet (gap x speed / closing speed), and it is read as far ahead in time as a car going your
  way. hwracecheck's pace on a crashy road is not the game's: it never puts a wrecked racer back,
  so the field piles up behind it - compare the contact counts over several seeds.
- NEVER PUT BACKTICKS INSIDE A BASH COMMAND (11-09): a node -e edit with template strings inside
  double quotes ran their contents as shell commands (bash's command substitution). Write the
  edit script with the file tool and run it with node.
- ONCOMING TRAFFIC ON A SINGLE CARRIAGEWAY NEEDS RACERS THAT PASS WITH CARE (11-09, ?oncoming=1):
  Deaf Valley's two lanes with the other way's cars in the right one sent the racers head-on into
  them (tools/hwracecheck.mjs: racer-traffic contacts 244 steps, two wrecks, the field at 66 km/h).
  Reading them at the closing speed did not help, nor holding the racers' lanes to the left one
  (1260 contact steps): the racing line keeps the whole road and the passing has no 'is the other
  lane clear' judgement. Twin carriageways are safe (the barrier between); the single carriageway
  got that judgement in bug 10 (11-15, ai/driverOncoming.ts: cars read along the road, kept to its
  side for an oncoming car within 4 s): head-ons 5.3 -> 2.1 per 10 racer-km on the twisty road.
- NOTHING SOLID NEARER THE ROAD THAN ITS RUN-OFF (11-09, the start crash review): 20-car starts
  (tools/scratch/_startcrash.mjs, which names a solid's hit by the solid's kind - the nearest
  barrier's name hid them) found the hardest hits on a start gantry's far leg (1.9 m past the edge,
  up to 39 m/s) and on street lights 2.5 m out, the 150 m before the line reaching into the corner
  before it at a half-size venue - and the pit wall, 3 m out, inside the first corner. A wall moved
  beyond 3.5 m stops narrowing the AI line (ai/line.ts WALL_NEAR): the field then uses the whole
  road there and its kerb, as by any Armco, so it is still hit, half as often.
- A FOLLOWED RAIL (spec.railsSeen) PUTS ARMCO AT THE RUN-OFF'S RIM, ~5 m past the edge, not where the
  rail is (11-09, Oulton Pork): it marks which stretches have Armco. Where the real barrier stands
  further back, lay it as spec.tyreWalls (the rim reaches the wall, two tyre rows in front): Old
  Hall's outside at its real 15-17 m (7.5-10 game m) took the start's hardest hit from 30.5 m/s
  (a parked car) to 13.8, where the rail's Armco at 5 m took 15.7 and doubled the hits. Two stretches
  close enough to share a barrier get one by rule - a traced line between them doubles it.
- A HAND FINISH'S drop / cut TAKES THE FIRST ROAD WITHIN 3 M of its spot (11-09, Oulton Pork): a
  spot by a junction cut the side road, not the one meant. Put the spot more than 3 m from every
  other road (tools/scratch/_lanelist.mjs lists each road's ends; `x y reach` those by a spot),
  and drop a finish entry the build warns "meets no road" about.
- A HAIRPIN TIGHTER THAN THE LEAST RADIUS IS EASED AWAY WHOLE, NOT JUST OPENED (11-09, Croughed):
  traceTrack opens a corner under spec.minR by smoothing it, and a U whose legs stand closer than
  twice minR (game) shrinks along its length until they are that far apart. Croft's Hairpin (legs
  33 m real, 17 game) went, the lap read 1616 m not 1711, and _closest.mjs found no close stretches
  (the legs were gone). Compare the traced lap with realLapM x share after every build; warp the
  legs apart (spec.warps) to twice minR.
- OSM MAY MAP A CIRCUIT'S BARRIERS AS barrier=wall (11-09, Croughed): one mapper drew Croft's with
  the raceways, on the lines the photos show (Spa's as walls and fences). tools/osmvenue.mjs reads
  guard_rail and jersey_barrier into data.rails, and the barrier ways its config lists ("rails":
  Spa); Croft's were laid as spec.railsSeen - leaving out the pit wall (world/venuepit.ts lays its
  own) and the walls round the paddock, the huts and a kart track.
- A PIT LANE THAT LOOPS ROUND INSIDE A HAIRPIN HAS NO ROOM AT 1/2 SCALE (11-09, Spa): La Source's
  pit exit turns 150 degrees inside the hairpin to join after it; at the game's scale the hairpin's
  two legs leave no room for a 9 m lane (it folded back, its wall on the lane). The loop is cut
  from the map (tools/venues/spa.json "trim") and the lane eases into the straight before it.
- A TUNNEL WHOSE FAR ROAD IS A PUBLIC ROAD IS DROPPED (11-09, Spa): the venue keeps service roads,
  not primary / secondary ones, and short pieces (under 30 m, or a stream bridge) are left out, so
  a tunnel's outer road can end in nothing and the tunnel goes. A hand-drawn road (spec.finish
  .roads) out to a building or a road gives it its far end (Paul Frere's tunnel).
- EVERY PROP IS TESTED FOR THE SCREEN TWICE A FRAME (11-09, Spa's forest): render/props.ts walks
  the whole list for the layers under and over the cars, so a prop's cost is paid wherever it
  stands. 8000 trees at Spa: CPU x4 work 12.5-13.7 -> 16.7-17.6 ms a frame (the scan ~8 % of a
  profile: drawPropList, propVisible, drawProps); a grid of props by cell would pay for the screen.
- A CATCH FENCE BREAKS WHERE TWO STANDS' SPECTATORS DO NOT MEET (11-09, Monza): the edge marks
  30 m round each stand's corners as watched; between two stands a few metres left over became
  Armco shorter than a run, dropped - a 4-8 m gap between two fence runs, and a fence jogging round
  a stand broke the same way. tools/scratch/_barriergaps.mjs (barrier ends 0.3-12 m from another
  barrier) finds them; the hand finish moves the stand (spec.finish.move).
- A ROAD THAT CROSSES ITSELF (11-10, Snoozuka's figure of eight; owner: "keep the figure-of-eight
  as a drivable bridge"): every lookup of "where on the lap is this point" took the NEAREST stretch,
  and on the bridge the road below is as near - MEASURED: on the 25 x 13 m of road over the cut the
  plain lookup took the road below for 99 of 325 points (the race order, the ground under the
  wheels, a reset, the AI's re-place, the minimap would all have jumped half a lap). Now the road
  below is the race road's own tunnel crossing (world/venuecross.ts portals, Crossing.track) and
  its segments are marked under (world/trackunder.ts): a car's lookups are made at its LEVEL
  (tyrewall.ts queriesAt / onGroundQuery: the ground's leave the stretch below out, the
  underpass's take only it); a car in it keeps its race progress along it; a reset never lands in
  its cut. Every build-time question still sees the whole road, and a level whose road never
  crosses itself has no marked segment - the same answers (worldhash, simhash). The bridge has
  its own parapets (underParapets: the edge stands neither over nor under a crossover), the
  road below is not drawn under the ground (road.ts ribbonSurfaceAt). Proved by
  tools/scratch/_crossovercheck.mjs (an AI field passing both legs: no progress jump, no car on
  the wrong level, the resets and re-place) and _crossovershots.mjs (the live game: the car in
  the cut, hidden under the bridge, the minimap); barriercheck, venueaudit and propcheck judge a
  barrier or a solid on the ground (the bridge's parapets are not on the road below).
- A TOOL PUTS A CAR DOWN WITH THE GAME'S reset (11-10, _crossovershots.mjs): a car moved by
  setting x and y keeps the height of where it was - 7 m below the back straight it popped out of
  the ground, flew and crashed on the bridge, a crash that was never the bridge's.
- A RACED PUBLIC ROAD'S NODES ARE HUNDREDS OF METRES APART (11-10, Le Manky): tools/osmvenue.mjs
  kept a feature within reachM of every 4th node of the race pieces - enough on a raceway, whose
  nodes are metres apart, but the D338's straight (raced with "roadRace") has a node every
  100-400 m, and the concrete walls beside the Hunaudieres fell out of reach (a 100 m stretch of
  the straight open both sides). A raced public road is now measured every 20 m along it; the
  other venues, which race no public road, write byte-identical files (all 17 configs rerun).
- AN ARMCO SIDE ALL ROUND IS A RING (11-10, the Nordschlep: no pit lane, barriers all round): the
  edge flared both ends of a whole-lap run apart at the lap's start - a 1.6 m gap, the two ends
  overlapping 14 m. A run that closes on itself is no longer flared (world/venueedge.ts).
- THE KERBS WERE DRAWN LAP-LONG ON EVERY GROUND TILE (11-10, the Nordschlep): road.ts
  drawCurvedKerbs tested every lap point against every kerb and drew every tooth of the lap on each
  tile (and overview) it painted - 49 000 tests and 492 teeth at Spa, 563 000 and 1502 on the
  10.4 km Nordschlep, 17 % of its CPU profile (spikes to 250-290 ms at CPU x4 as tiles paint).
  FIXED (owner 11-10: "Ok"): render/kerbs.ts finds each kerb's teeth once per subtrack and skips a
  kerb whose box misses the tile - 21 teeth a tile on the Nordschlep, the same pixels. Likewise
  render/propgrid.ts: props filed by 32 m cell, a frame tests the cells round the screen, not
  every prop twice. A per-frame or per-tile loop over the whole level is fine at 3 km and 500
  props; the long laps and the forest are where it shows. Tested exact by
  tools/scratch/_kerbcheck.mjs and _propgridcheck.mjs, and renderhash.
- A PIT LANE THAT RUNS ON (11-10, Yass Marina's pit exit tunnel under the first corner): a venue's
  pit lane was eased into the track at BOTH ends (its merges), but Yas Marina's runs on round the
  first corner's outside into a tunnel, and its exit lane comes up inside the corner. Now
  VenueSpec.pitHeld names the ends that do not merge (world/venuepit.ts: held at full clearance,
  the pit wall run on to them), finish.roads lays the two pit roads to the tunnel's mouths and
  VenueSpec.pitTunnel stands its portals (venuecross.ts pitTunnelPortals; world/crossings.ts
  pairs them as one crossing). MEASURED with tools/scratch/_pitdrive.mjs (a car down the whole
  pit path by pure pursuit, the game's world clamp): first the eased lane folded at the pit
  entry's corner and the car hit the pit wall; then a pit road still turning at a portal met the
  cut's walls - an 8 m straight run in and out of each mouth and the tunnel turned 40 deg to the
  track (a pit road beside it turns in less) gave a clean run, on the crossing from 327 to 383 m
  of 565. _pittunnelshots.mjs drives it in the live game.
- A U-SHAPED GRANDSTAND IS SLICED ACROSS ITS HAIRPIN (11-10, Yass Marina): osmvenue.mjs slices a
  long stand along its length, each slice its own box - Yas Marina's North Grandstand is one way
  wrapped round the old hairpin, so each slice's box spanned both legs and the hairpin between,
  one standing across the new hairpin's two legs (propcheck FAIL; moving it only put it on the
  next slice). The config's "skip" now leaves out any way (not only a raceway), and the stand is
  traced again in "extra" from its own nodes as its three parts (two legs and the north end).
  Likewise the "Grandstand Oasis" fan zones, read as stands by their names, skipped.
- A STREET CIRCUIT'S MAPPED FENCES ARE ON ITS WALLS (11-10, Yass Marina): OSM draws Yas Marina's
  debris fences on top of the concrete walls as barrier=fence and few of the walls, so the mixed
  fences (world/venuefences.ts) made it 91 % chain link (tools/scratch/_fencemix.mjs). Following
  only OSM's walls, with the aerial photographs' line 10 real m off each side as Snoozuka's: Armco
  73 %, catch fence 27 % (at the grandstands), wood 0, open run-off 5.3 % of the sides.
- A BIG WATER IS HUNDREDS OF THOUSANDS OF CELLS (11-10, Yass Marina's marina): the ground painter
  keeps a merged cover as one object per 0.5 m cell and filters every one on each tile it paints
  (render/ground/covers.ts filterCellsInView). The marina, 370 covers over 48 600 m2, is ~194 000
  cells (Snoozuka's ponds 38 000, Spa's 90): MEASURED JS heap 67-71 MB with 10 AI against Spa's
  55-59, covers.ts 6.6 % of the CPU x4 profile (Spa: not in its top 25), work p95 35 ms against
  Spa's 27. Proposed, not done: the cells filed by tile (as render/propgrid.ts files props).
- HOCKENHEEM (12-15, worker CP, ?hockenheim=1; levels/hockenheim-venue.ts, venues/hockenheim.ts from tools/venues/hockenheim.json by osmvenue.mjs; the config script is tools/scratch/cp-hockconfig.mjs): the post-2002 GP layout traced from OSM like Yass Marina - 16 raceways chained, OSM loop 4570 m (real 4574), 2238 m in the game at 1/2. Overpass refuses a bare curl (permanently banned reply): a named client User-Agent got the data. MEASURED: (1) the lap is 2.1 % short of half the real one: the Spitzkehre and the Ameisenkurve are tighter than the game's minR 10 (half road 6.5 + kerb + margin), so they are eased wider - minR 6 gives 2286 m, 8 gives 2272; kept at 10 (CLAUDE.md corner rule). (2) The F1 team cars lap it in 86.5 s against Yass Marina's 101.1 s: the real record laps are 73.8 and 86.1 s, ratio 0.857 real, 0.856 in the game. (3) OSM maps the circuit's guard rails and walls, so followRails alone gave Armco 79 %, catch fence 19 %, wood 2 %, open run-off 2.9 % of the sides (_fencemix.mjs): no seen-from-photo rails needed. (4) The forest round the circuit is OSM relation 2165864 (Schwetzinger Hardt): its outer ring runs along the circuit's fence, so the woods stand outside it north and east; osmvenue reads only outer rings, which is right here. (5) The pit lane is mapped Boxengasse; its tags get name Pit Lane (the tool finds pit lanes by that name). (6) The stadium's stands (LBBW-Haupttribune, Osttribune = the old Mercedes-Tribune, Sud and Nord) come from OSM as stands. (7) EU-DEM heights fitted as 6 hills, 15 m from the stadium up to the Parabolika. NAME: Hockenheem proposed, for the owner to confirm.
- MUGELLOW (12-15, worker CQ, ?mugello=1; levels/mugello-venue.ts, venues/mugello.ts from tools/venues/mugello.json by osmvenue.mjs; config script tools/scratch/cq-mugconfig.mjs, rails and gravel traps ds-mugtraps.mjs, which replaced cq-mugrails.mjs): the GP circuit (5.245 km) traced from OSM at 1/2 like Hockenheem - 42 raceway ways chained, OSM loop 5251 m, 2624 m in the game; the map names every corner (Arrabbiata 1 and 2, Scarperia, Palagio, Correntaio, Biondetti, Bucine, San Donato, Luco, Poggio Secco, Materassi, Borgo San Lorenzo, Casanova, Savelli). Same Overpass User-Agent rule as Hockenheem (a generic client name). MEASURED: (1) OSM maps NO guard rails here (3 walls and a fence elsewhere), no gravel traps and no mapped trees: followRails alone left 23 % of the sides with Armco / catch fence (the rest open grass). So a guard rail is LAID along each side of the lap 15 m out (cq-mugrails.mjs, written into the config's extra as barrier=guard_rail, left out by other road and the pit lane): a STAND-IN, not a trace (Armco 3879 m, catch fence 737 m, pit wall 444 m = 88 % of the sides); delete the config's extra and set followRails false to drop it. (The first build drew no gravel; see the GRAVEL TRAPS entry below, 12-16.) (2) venuescenery only passes mixFences when a rail exists, so a venue with no rails gets no wooden fence on its open run-off. (3) The two woods are OSM relations 9849812 (east of the circuit) and 17460046 (the big forest); the circuit itself stands on open hillside, so only 81 of the 1800 trees are within 100 m of the road. No cypress prop exists (only japan has one in text). (4) EU-DEM 25 m heights: 46 m between the lowest (Arrabbiata, 247 m) and highest (292 m, the Poggio Secco side) point, fitted as 12 hills (rms 1.7 real m on the lap; 14 hills gave 1.5). (5) The lap is 124.1 s for the scripted hatch; the F1 team cars lap it in 98.1 s against Yass Marina's 101.1 s: the real race fastest laps are about 78.8 s (Mugello 2020, to be checked) and 86.1 s, ratio 0.92 real, 0.97 in the game - the game's Mugello is slower than the real ratio says. NAME: Mugellow proposed, for the owner to confirm.
  - MUGELLOW GRAVEL TRAPS (12-16, worker DS, behind ?mugello=1; tools/scratch/ds-mugtraps.mjs writes them into the config's extra as closed natural=shingle ways, which osmvenue.mjs reads as traps, then `node tools/osmvenue.mjs tools/venues/mugello.json`): real Mugello is known for wide gravel traps on the outside of its fast corners and OSM has none, so 15 traps are LAID (a stand-in from the real circuit's known layout, not a trace): the outside of each corner (side from the corner's turn), from 15 real m off the centre out to a depth that ramps up and down along the corner (real m: Arrabbiata 1 and 2 50, San Donato 55, Poggio Secco 40, Scarperia, Luco and Borgo San Lorenzo 35, Materassi 32, Palagio, Bucine (ESTIMATED), Casanova and Savelli 30, Correntaio 28, the two Biondetti halves 20; 57 000 m2 real in all), cut short where another stretch of road or the pit lane is within 20 m. The existing trap system does the rest: gravel surface, tyre rows, and the Armco 2.5 m behind each trap. The stand-in guard rails (extra, barrier=guard_rail) now run 5 m behind each trap's outer edge instead of 15 m out (detection only: the game puts the Armco at the trap's back anyway). NO TARMAC RUN-OFF was added or removed: the map has none, and the real circuit's tarmac areas (the pit exit, parts of Bucine and Biondetti) are not known well enough to lay (an estimate); everywhere else the run-off stays 5 m of grass to the Armco. MEASURED (PC, hatch-rwd, 6 cars, 3 laps, seeds 7 8 9, MUGELLO=1, before ac2d4ae7 vs after): seconds off the road, all cars, diff 0: 91 s -> 139 s; diff 4: 54 s -> 77 s; stuck / injured put-backs (diff 0: 2 -> 2; diff 4: 0 -> 3); fastest lap diff 0 110.5 / 109.9 / 112.5 -> 110.6 / 111.6 / 112.7, diff 4 97.3 / 97.1 / 97.7 -> 96.3 / 97.0 / 97.3. The AI racing line moves in 83 of 1749 points, by 0.20 m at most (the line keeps off loose ground beside the edge); mu is the same. worldhash and simhash SAME with the switch off. Cq-mugrails.mjs would wipe the traps if run again: use ds-mugtraps.mjs.
- A WALL AT THE REAL ROAD'S EDGE LANDS ON THE GAME'S ROAD (11-10, Bathworst): Mount Panorama's
  concrete walls stand at the edge of an 8-9 m road, 4-5 real m off the centreline - at 1/2 scale,
  pushed out for the game's 13 m road (realRoadM), 5.75 m off: inside the 6.5 m half width. The edge
  looks for a followed rail from 0.5 m past the road's edge out (venueedge.ts railBeside), so it saw
  none there - open run-off, a wooden fence set back 15 m over Skyline. Where a mapped wall or fence
  stands within 10 real m of the centreline, a line 10 real m off that side is followed instead
  (railsSeen; 20 runs, 72 % of the sides): Armco 91 -> 94 %, wood 3 -> 1 %.
- A VENUE'S OWN RUN-OFF (11-10, Bathworst: "concrete walls right at the edge and little run-off"):
  the edge's barrier stood RUNOFF_M (5 m) past the road's edge wherever no trap, tyre wall or old
  piece set it; VenueSpec.runoffM gives a venue its own (world/venueedge.ts RimLines.runoff; no
  other venue gives one). Not below the edge's ROAD_CLEAR_M (2.5 m): MEASURED at 2 m the rim's
  points failed the road clearance and 80 % of the sides went open (barriers gone, marshal posts
  hit). At 3 m, a 300 s 20-car race (tools/scratch/_startcrash.mjs, seed 11, ~2 laps): barrier hits
  19, hard car hits 26, off the road 30 - at 5 m 20 / 24 / 27; Spa 8 / 17 / 32, Snoozuka 37 / 40 /
  58 (its portals' hits left out: the node tool has no crossings). The walls hard by the road
  catch a car off it sooner; the field does not pile up.
- A PIT WALL ROUND A TIGHT CORNER FOLDS BACK (11-10, Bathworst: its pit lane runs round the inside
  of Murray's Corner and Hell Corner): the wall's line, offset inside a corner tighter than its
  offset, stepped back on itself (venueaudit "barrier folds back" x6). world/venuepit.ts unfold
  drops a point whose step turns back more than a right angle; every other venue's wall the same
  (worldhash SAME).
- A RACE ROAD'S OWN TUNNEL ROUND A BEND (11-11, Moanaco: Boulevard Louis II under the shore's
  hotels, 356 real m bending 60 deg): a crossing is a straight way between its ends, and a 190 m
  game tunnel bowed 23 m off that line. VenueSpec.tunnel names the piece; the stretch is the race
  road's own underpass (trackunder.ts, as Snoozuka's) with no road over it - its portals on the
  road at each end (venuecross.ts roadPortals, the first carrying the road's centre as
  Prop.path), the crossing's walls along the road (crossings.ts bentTunnel), a car on only through
  a mouth (Crossing.mouth, not anywhere across the bend's span), the edge on past the portals to
  the lintels. ITS COVER IN SLATS (owner 11-11: "in thin sections with gaps so you can see through
  but vision is obscured"): 3.2 m stone slats 1.4 m apart, lintel to lintel (tunnelCover, solid on
  the ground), the car hidden under each (Crossing.hidden: the slats' outlines, render/screen.ts)
  and seen between, the road below drawn (trackunder.ts underRoadOver ghosts only a crossover's). Every other venue's crossings, edges and props
  the same (worldhash). crossingcheck drives a bent tunnel along its road (checkBent).
- A PIT LANE BETWEEN TWO ROADS 16-18 REAL M APART HAS NO ROOM AT 1/2 (11-11, Moanaco: the pit lane
  up from Rascasse beside the Rascasse approach): the lane is held 14.6 m off the road it runs
  beside, a barrier needs 2.5 m off a road's edge and a barrier's end 8.5 m off the lane's centre
  (venueedge.ts END_ROAD_M) - the lane overlapped the approach. A warp (14 real m over 40 m, the
  start straight's south end and Noghes with the lane) and the approach eased toward the harbour
  (up to 16 real m) gave 17.7 m; the lane's entry moved from the corner's apex (in its island at
  the game's widths) to Avenue du Port. tools/scratch/_moseal.mjs (a flood fill from the start,
  barriers and solids grown half a car) found each gap the eye missed.
- A STREET VENUE'S TOWN IS PAVED (owner 11-11 on Moanaco's town on grass: "make pavement or
  anything else you need"): VenueSpec.base sets the ground off the road (Moanaco: concrete, the
  existing ground art - pavements, quays and squares to the water's edge), its parks, gardens, lawns and
  woods grass in their mapped outlines (tools/osmvenue.mjs "parks"; world/venueparks.ts holds
  each outline 13 m off the road, an inset; a park the road crosses, or a strip between two roads,
  left out), its street trees OSM's natural=tree nodes ("treeNodes") and rows 25 real m off the
  lap (tools/scratch/_mostreettrees.mjs) laid as tree rows - beyond the walls (a venue's trees keep
  6 m past the run-off's rim), its car parks left out (mown grass with parked cars). A concrete
  pit lane did not show on the concrete town: VenueSpec.pitSurface (Moanaco's tarmac, as the
  real one). Every other venue: grass and a concrete pit lane, as before (worldhash). The Armco is the
  game's own on every base (owner 11-11: "use our original Armco / fences": a dark rim tried on
  the concrete, taken out).
- A STREET VENUE'S BARRIERS TIDIED (owner 11-11: "messy and cheap"): VenueSpec.tidyEdge
  (world/venuetidy.ts, Moanaco's) cuts a barrier's loop at its crossing, drops a run's fold back
  along itself (a rim up one side of a narrow U and down the other: the Armco doubled inside
  Portier) and a short run doubling another, and joins two ends under 7 m apart where the join
  keeps off the road and the lanes (the pool's chicane: the tyre wall that sealed it, messy, out).
- A HARBOUR'S SLICES MASKED THE GPU FIELD A HUNDRED TIMES (11-11, Moanaco: "it takes ages to
  load"): at a race's start every scenery water cover marks its ground dirty, each as the square
  of its length - 340 long turned slices over one harbour, overlapping: MEASURED 21.7 s from
  launch to the first frame (Yass Marina 5.0, Brands 1.5). world/puddles.ts mergedAreas marks one
  box round them where that is smaller: 3.3 s, the same pixels (renderhash).
- A STADIUM TRACK IS BUILT AT FULL SIZE (11-11, Wobbly Stadium): at the venues' 13 m road two lanes
  side by side need 20 m centre to centre (a barrier between: 2.5 m off each road's edge), so a
  half-size Wembley (its pitch ~140 x 100 m) holds none; the ROC path is laid at its real ~800 m in
  a bowl ~210 x 170 m (VenueSpec share 1). Every ROC stadium's data comes from ONE generator,
  tools/scratch/_rocdata.mjs <id> (a config per stadium: the outer lane's corners - each its own
  radius, sides leaning, a kink or a double apex (owner 11-11: "each corner should feel unique")
  - the inner lane the same lines 20 m in, the crossover's place, which sides are gravel, the
  bowl's shape; it writes the barriers' lines as data.rails, each hairpin's tyre rows as
  data.tyres, the flags as landmarks).
  Where four arms meet at a crossover the edge ends short of the portals: tidyEdge 'fences'
  carries each end on to a portal's wall corner and seals it (_moseal.mjs: 0 escapes; below: A
  STADIUM'S CROSSOVER IS A STRAIGHT X). An end lying along another barrier is trimmed
  (world/venuetidy.ts trimDoubledEnds), so no Armco is drawn twice. Each stadium dresses itself
  from the shared kinds (owner 11-12: "make each stadium / track slightly unique aesthetics, track
  litter / props"; "don't include things that will obscure gameplay" - nothing over the track):
  The Bird's Mess its bowlLook, litter, floodlight ring and mown lattice. tools/aifieldcheck.mjs
  steps no crossings (world/crossings.ts clampWorld): on a stadium its field stalls at the bridge,
  0 laps (Stade de Prance too) - use tools/scratch/_crossovercheck.mjs and _rocrace.mjs.
  DRESSING IS LAID AFTER THE BOARDS (11-12, ?stadiumprops=1): a landmark is a building to the edge
  and the boards - one near a board pushed it along its fence (one board went), and the catch
  fence kept off it. VenueSpec.dress is placed once the boards and the edge stand, and an item
  2.5 m from a board or 1.5 m from a barrier is left out (world/venuebowl.ts). A stadium's catch
  fence stands ~15 m off the outer lane, not at the 10 m rail: its apron is 15 m out to the flags
  (Wobbly's a few metres - its dressing is in the infield).
- THE ROC START (owner 11-11: "cars on separate track halves and timed, 1 full lap; optional laps
  still in test and optional AI quantity"): Level.splitStart - you on the start line's half, the
  rival alongside on the other lane (the path's other half: game/grid.ts splitLineDist), each
  car's laps counted from its own line (GameCar._origin), so a lap is the whole path for both and
  the race is on time; TEST MODE's setup defaults to 1 rival, 1 lap, both still selectable.
  MEASURED (tools/scratch/_rocrace.mjs, Wobbly): the two cars 20.1 m apart at the lights, each
  through one 772 m lap, the results 44.59 s / 46.24 s.
- A CROSSOVER'S UNDERPASS FOLLOWS ITS ROAD (11-11, owner: "tunnels and edges still seem
  misaligned"): its portals turned along the road at each end and its walls along the road's own
  path (world/venuecross.ts roadPortals: Moanaco's bent-tunnel crossing). The bridge's parapet is
  left out where it runs along a portal's walls (the roads' X), so no Armco runs over a cut.
- A STADIUM'S CROSSOVER IS A STRAIGHT X (11-11, owner: "the tunnel is wonky now"): under an
  S-bend no portal can be square with its road (the road turns along it - its open end led onto
  grass). Two straight diagonals, 25 deg off the lanes (50 between), each into its lane by a 30 m
  bend: the underpass straight from mouth to mouth (portals 0.05-0.45 deg off the lane, centred).
  Two limits set it (tools/scratch/_rocdata.mjs prints both): the straight must run past the
  underpass's end (venuecross halfLength), and the crossing must be steep enough that the cut's
  corner at the lintel (7.7 m out) clears the road over's edge - at 30 deg between them a car on
  the bridge road's edge met the portal's wall. Neither fits at the lanes' 20 m: along the south
  straight that carries the crossover the inner lane runs 30 m in. The stadium's trace is smoothed
  lightly (2 passes: the default 10 spread the bends 4 deg into the portals), and its barrier ends
  by a portal are carried on to the wall's corners (world/venuetidy.ts tuckToPortals; two barriers
  meeting in a V by a wall, each to the corner on its own side - else they crossed): no gap, no
  pocket, no corner to catch (tools/scratch/_portalcheck.mjs: 24 drives at 15 m/s, 0 hits;
  tools/scratch/_crossplan.mjs draws the plan). barriercheck lets a barrier's point stand on a
  portal's wall corner (where the wall itself stands).
- A CAR'S LAMPS UNDER A TUNNEL FOLLOW WHAT HIDES THE CAR (11-12, owner: "lights seem to turn off
  in tunnels they shouldn't"): a straight tunnel hides the car from lintel to lintel and its lamps
  with it; a cover in slats (Moanaco's: Crossing.hidden) shows the car between them, and its lamps
  were out there (render/light.ts lampsHidden: now lit, clipped off the slats). Measured in every
  tunnel kind at night with tools/scratch/_tunnellights.mjs before touching it.
- A CAR ON A ROAD'S EDGE MUST CLEAR A PORTAL (11-12, owner: "the tunnel still just touches some
  barriers"): drives at the edge (tools/scratch/_portalcheck.mjs EDGES=6,6.5) found two. The cut
  was 0.6 m wider than the road each side - a car on the lane's edge out of the bend met the end of
  the wall - and the lintel's corner stood 1.05 m past the bridge road's edge, where the barrier
  met it. A crossover may ask for more of both (VenueSpec.crossover spareM: its cut wider each
  side; clearM: its lintels further out; Snoozuka asks for neither): the stadiums 1.5 m and 2.4 m,
  the lane gap there 32 m - the walls 2.1 m past the road's edge, the corner 2.49 m past the bridge
  road's. A barrier meets a portal's open end at the wall's inner corner (it flares into the
  mouth: a car sliding along is led in, never onto the wall's end), its lintel end at the outer.
  Steeper (34 deg, 15 m bends) was worse: cars on the edges strayed out of the tight bends. A
  test driver holding an offset line drifts outward on a bend at 15 m/s past ~6 m: read edge
  drives beyond that with care.
- A JUMP ACROSS A ROAD IS SEVERAL PIECES (11-12, L.A. Lively's gap jump): a terrain ramp or table is
  full height only on its middle line (cos^2 to its edges), so one the road's width was a kicker for
  a car on the lane's middle only - the AI, on its line a few metres off, 0-3 of 20 cleared the
  16 m gap. Pieces half their width apart sum to a flat full height (cos^2 + sin^2): five, 3.5 m
  apart and 7 m wide, stand the whole road; then 19 of 20 cleared (tools/scratch/_aigapcheck.mjs).
- A STADIUM'S BOWL NEEDS ROOM AT THE HAIRPINS (11-11, Stade de Prance): the catch fence stands
  10 m past the edge where the stands watch; an ellipse round a long lane box came within 25 m of
  the hairpins' outside, the fence had no room and left 16 escapes. The bowl is a superellipse
  (power 2.5) 12 / 8 m further out: 0 escapes. A spec's tyre wall there (VenueSpec.tyreWalls)
  pushes the rim out 6 m more, so a stadium's hairpins have tyre rows (data.tyres) instead. A board
  needs its face 1.5 m clear of every prop: a flag row 18 m out blocked every catch-fence board.
- A STAND BESIDE A ROAD WATCHES ITS FAR SIDE TOO (11-11, Moanaco): the edge marks 30 m round a
  stand's corners as watched, so a stand by the swimming pool turned 26 m of the road's other side
  (beside the pit lane) to catch fence - a run shorter than MIN_RUN_PTS, dropped: a 19 m gap. The
  pool's grandstands (N, O, P) were left out; T and K stand.
- A WALKING TRAIL'S BRIDGES ARE NOT OVER THE TRACK (11-10, Bathworst): the Mount Panorama
  Boardwalk runs beside the road, mapped with bridge=yes over drains by the walls and
  bridge=boardwalk along Skyline and the Esses; any bridge deck within 10.5 m of the centreline
  is a crossing (venuescenery.ts), so they stood 70 m footbridges along the track. The aerial
  photographs show none over the road: skipped in the config ("skip" leaves out any way).
- THE HILLS' FIT CAN SHARPEN A CREST (11-10, Bathworst): 40 cos^2 hills fitted to SRTM with 200 m
  ones among them made Skyline's crest 240 real m in radius against SRTM's 480 (and a 340 m game
  crest on Mountain Straight that SRTM does not have); without the 200 m hills: rms 1.2 -> 1.4 m on
  the lap, Skyline 380-430 m. tools/scratch/_crestmap.mjs lists every crest sharper than a radius
  with the speed that makes a car weightless there (v^2 = g R) against what the careful driver and
  a flat-out driver carry; tools/crestcheck.mjs the airtime by stretch.
- A RESET ON A TWO-WAY ROAD NEVER TAKES "THE NEAREST EDGE" (11-09, owner: "reset still can leave me
  on the opposite carriage way !"): the circuits' reset puts the car on the edge it left by, and a
  car thrown over the Jersey barrier left by the oncoming side's. Every endless-road reset - the R
  key, a stuck car, the off-road and wrong-way guards, an AI put back - goes to our hard shoulder
  (highway/road.ts shoulderOff), facing up the road; tools/scratch/_resetspots.mjs tries each.


## Routine

- Work in a worktree, never the served clone: `git worktree add -q --detach ../rac3r-wt origin/main`,
  then a node_modules junction (`cmd //c mklink //J ...rac3r-wt\node_modules ...rac3r\node_modules`).
  Clean up: `cmd //c rmdir` the junction first, then `git worktree remove --force ../rac3r-wt`; the
  clone's node_modules must still have 77 entries.
- Proofs: `npm run verify`; `node tools/settingscheck.mjs` for switches; `renderhash` (pixels; the full set is ~2.5 h on the laptop: use `--only <levels>`
  locally, the full set is CI's 12 shards)
  only for drawing changes, `simhash` / `worldhash` for physics / level changes. Reuse saved
  references (`tools/.renderhash` etc.) between changes instead of re-saving on the base. A change
  meant to alter pixels: prove the old path SAME with `RAC3R_QUERY=<switch>=0`, then save new ones.
- Photograph visual changes at 844x390 and 390x844 and look at them before reporting.
- A level added, or its look changed: `node tools/thumbs.mjs <id,...>` paints its menu thumbnail into
  assets/thumbs (shipped: src/menu/thumbfiles.ts; tools/thumbcheck.mjs, in the suite, fails on a
  level without one). The menu no longer paints them itself (11-10: the first TEST MODE tap after an
  update froze 37-49 s on the laptop painting all of them).
- CI IS FREE BUT QUEUED (owner 11-11: "note that in any handover"): the repo is public, so GitHub
  Actions minutes cost nothing, but a free account runs ~20 jobs at once and EVERY push to any
  branch starts ~14 (verify, checks, 12 renderhash shards). On 11-11, 93 runs in a day with three
  workers pushing: the suite took ~1 h queued instead of ~15 min. So: push a foreman branch only
  when the work is ready for main; stack several workers' commits on one branch and run CI once
  (cherry-pick, resolve the FIX / testlist / TODO joins); cancel the runs of superseded branches
  (`gh run cancel <id>`); a commit that changes only .md files needs `verify` alone. When the
  runners cannot install the browser ("Temporary failure resolving ... ubuntu.com" in the log -
  GitHub's outage, not our code), run the same steps on the laptop: a base worktree of main for
  `worldhash --highway 20 save` + `simhash save`, then `runall --skip renderhash,simhash,worldhash,
  verify`, `simhash`, `worldhash --highway 20` on the branch (~20 min; one heavy browser run at a
  time; the laptop can run out of memory - watch it) - or re-run the failed jobs later.
- To main: commit, `git push origin HEAD:refs/heads/foreman/<name>`, wait for EVERY check-run - `verify`,
  `checks` (the suite: menucheck, barriercheck ...) and the 12 renderhash shards (GitHub API
  `repos/staystale/Rac3r/commits/<sha>/check-runs`; 11-10: `verify` alone passed a commit whose
  `checks` failed), `git push origin HEAD:refs/heads/main`,
  delete the branch, then move the served clone: `git fetch -q origin && git checkout -q --detach
  origin/main`.
- TUNE THE AI TO THE TRACK, NEVER THE TRACK TO THE AI (owner 11-21: "we shouldn't be changing tracks to
  suit the ai really - the ai should be tuned to drive the track - coming off the track / running wide
  ect isn't good if it's always but sometimes is ok"; "we ideally want to tune our racer ai not change
  it"). Followers adjust and pressure the car ahead, never panic-brake.
- EVERY CAR HAS ITS OWN REAL PARTS (owner 11-16: "all cars get unique parts like that... don't
  reuse stuff unless it's suitable"): the crash parts a car loses are that car's real ones - door
  count, bonnet and boot shapes, a van's sliding and rear doors, a bus's own panels. A shared
  generic part only where it truly matches.
- ALWAYS CHECK FIRST (owner 11-30: "Always check first if working on an established project! Make this
  a rule and follow it"): before any plan, proposal, worker brief or build, search TODO.md, NOTES.md,
  BRIEF.md, TODO-DONE.md, ENGINE.md and the code for what is already agreed and what already exists,
  and build on it - no new systems unless needed; ask only where the agreed design is silent. Every
  worker brief quotes the agreed design it builds on.
- DISCUSS AND PLAN FIRST, DOWN TO THE FUNDAMENTALS (owner 11-16: "always discuss things before we do
  them and plan them in detail and show me down to the fundamentals how it's working. Even if I
  don't understand code perfectly, show me it in brief"): before ANY build - a car, a fix, a look, a
  mechanic - the owner gets the plan: what it is, how it works step by step in plain words, the key
  numbers, a few lines of the core code explained, photos or mockups for a look, and the open
  choices. Build only on their yes.
- EVERY NEW MECHANIC IS EXPLAINED IN THE WALKTHROUGH (owner 11-15: "Make sure it's all explained in the
- CLASSES ARE FIXED, SERIES ARE BY SPEC (owner 12-14): a car's class never changes with upgrades; upgrades only decide which races/series it may enter. Race classes (BTCC, GT3, Group B, Kit car, S1600, RX Supercar ...) are series open to their purpose-built cars and to any car whose race row meets them. No duplicate cars: a race version is the road car upgraded, never a second car. Spec changes (upgrades) happen in the STORY garage only; the Test-mode garage never changes a car's spec (stock in its class, race spec via a series picker).
- ONE AI SYSTEM (owner 12-14): "one AI system ideally that doesn't change per track". AI driving rules depend on physics (speed, grip, slope), never on which level or category it is. No per-track AI gates.
- DRIFT EVENTS (12-15, ?drift, docs/specs/drift.md): "drift as much as possible" is the EVENT's ask (Level.drift -> ctx.drift: a target slip angle), never a per-level or per-category AI gate; the slide controller (ai/driftControl.ts) is part of the one AI and reads only physics (velocity, yaw, the road, the ask). The skid pan proves it, the drift track (Ebisoo Minimart) hosts it. LESSON: a held drift needs the speed to match the radius (lateral grip ~0.62 of mu x g): fit the gains on a pan at a radius the car can carry, and start a slide only near the slide's speed. LESSON (Windows): process.env.OS is "Windows_NT"; never read a dial from an env name that the OS already sets.
- DRIFT EVENT: SOLO QUALIFYING (12-15, ?driftevent with ?drift, docs/specs/drift.md section 8): every competitor (you + the AI count) 2 solo runs, one car on the track, best counts; your run is driven, the AI's are SIMULATED (game/driftsim.ts: the same car physics, ground and fence steps as an AI car, the one AI with the event's ask, judged by ai/driftRun.ts, the same code as yours); a board between runs and a sheet at the end on the results pane. NO HUD banner (the game has no score on the HUD): a run's score shows when it ends. LESSON (measured with the real armco, tools/scratch/cv-qualsim.mjs): the drift AI was fitted with no barriers (the skid pan, _driftai.mjs has no fence); against the armco 80 to 100 percent of its Ebisoo laps end in a spin, a wall or a stop, so most AI runs score 0 - the AI's own work (CK / drift), not the event's.
- REAL-WORLD DETAILS (owner 12-14): the owner cannot check real-world facts online (which road a stage uses, where a jump or stones really are); do not ask him to - decide them from the map data and say what was assumed. Ask him about names, looks and feel.
  walk thru the first time an event of that type ect starts"): the first time an event of that type
  starts, its rules cards (guide.ts RULES) say what is new - in the same task as the mechanic.
  Owner 12-13: every NEW EVENT TYPE (derby, Test Centre missions, SST, ...) gets a THOROUGH first-time
  introduction of how the event works; Story missions also say on entry what is happening and WHY
  (the story reason); the first learner mission or two walk the player through each thing to do,
  step by step. The walkthrough wears the MODERN menu colour scheme (the Menu Redesign artifact), not
  the original one.
- Commit tags (11-07): a commit MEANT to change the simulation / the AI says [sim], level data
  [world], the pixels [look] - the `checks` workflow then reports that hash instead of failing it.
  Untagged, a difference fails: it was not meant. A level change that moves anything drawn (a
  board, a road) changes the pixels too: [world] [look] (the Brands board and loop, 11-08, failed
  renderhash on [world] alone). An AI change moves the cars renderhash photographs: [sim] [look]
  (bug 10, 11-15, failed the highway frames on [sim] alone). The push to main needs only `verify` on that commit; a red
  renderhash that shows only the meant levels is not a reason to run CI again.
- Phone runs: `node tools/phonereport.mjs <report log> --since <UTC time>`; the log path is in the
  owner's README / the test server's start-up.
- Long tools: run in the background, write to a file, poll it. One heavy browser tool at a time
  (6 GB laptop). Stop processes by PID only.
- Long inline text in the Bash tool can fail to parse: write scripts to a file and run them.
- `npm run verify | tail` returns tail's status: `set -o pipefail` before chaining a commit / push.
- Deleting lines: `sed '/pattern/d'` or a node script, not an Edit whose old text starts with a
  newline (it joined lines in CRLF-history files).
- Never edit `src/` in the worktree a proof is running from: the tools load it as they go.
- CI logs: the portable GitHub CLI, `C:/Users/Admin/tools/gh/bin/gh.exe run view <id>
  --log-failed -R staystale/Rac3r` (the anonymous API shows only pass / fail).
- A HELPER SESSION IN PARALLEL (the venue helper, 11-08): its own worktree (`Desktop/G/rac3r-venue`)
  and its own CHECK_PORT for its browser tools - the helper 8090-8110 (8103), the foreman 8121
  (11-10: both on 8097 once, and one stopped the other's server mid-renderhash). The tools start a
  server on 8090 by default, and one that finds another worktree's server answering USES IT - a
  proof then measures the other worktree's code. One heavy browser run at a time across both - the
  lock file `Desktop/G/.browser-busy` (who, what, when) around it. While the helper
  works, laptop frame times are noise: compare shares in a CPU profile, or wait.

## Machines

- THE LAPTOP (6 GB): builds, verify, photos, propcheck, barriercheck, venueaudit, crestcheck,
  thumbnails; it runs short of memory (check free memory before a browser run; under 900 MB stop).
- THE SECOND PC (8 GB, `billj@192.168.1.13`, key login, cmd; the game in
  `C:Usersilljworkac3r-proofepo`, commits sent as a git bundle): the heavy checks -
  worldhash, AI fields, lapdriver, framecheck. Its Edge runs in the services session with no GPU:
  its frames are slow to show (Knobhill no AI, x4: frame median 66.6 ms with work 25.9).
- CALIBRATED 11-14 (framecheck, Knobhill RX, day, work median per frame): with 20 AI the laptop
  at x4 200.9 ms, the PC at x4 214.5 (x6 had not finished after 16 min and was stopped, x8 not
  run) - both in the catch-up loop (12 steps a frame); with no AI the laptop at x4 20.2, the PC at
  x4 25.9. So the PC's x4 stands for the laptop's x4 (the slow-phone throttle): the PC does 1.07x
  (full grid) to 1.28x (no AI) the laptop's work there; its x1 (20 AI: 16.7-17.8 ms) is no phone.
  Compare timings only between runs on one machine.

## Tools worth knowing

- CARS (11-15): `tools/newcar.mjs <id>` runs every check for one car - carstats (beside the real
  car's published figures, tools/lib/realfigures.mjs, and the garage's saved numbers), carfeel,
  tyrecheck --car, partcheck <id>, aifieldcheck (tarmac, and loose ground for loose classes), its
  sprite, rolled and damaged pictures, a real crash and `tools/carlapshot.mjs` (racing with AI at
  844x390 and 390x844) - onto one sheet, shots/newcar/<id>/index.html + sheet.png (CHECK_PORT;
  --no-browser for the numbers alone). `tools/newcarstart.mjs <spec.json>` (--template for an
  example): a new car's ROSTER row copied from the nearest car with the real numbers filled in,
  each field marked REAL or COPIED, plus its REAL_SIZE and REAL_FIGURES lines.
- `tools/lightleak.mjs [level ...] [query]` (11-12): a car's light where it must not fall, at every
  tunnel and overhead deck over the race road - photos lamps off / on / off at stops before, in and
  past each, facing along and turned 0.9 rad; light on slats, past a tunnel's walls, in a straight
  one's underground stretch or on a deck's top is a LEAK (its photo marked, in
  tools/scratch/lightleak). Run it after any change to the night layer, a crossing or a deck.
- `tools/tilecost.mjs` (tiles by reason), `tools/framecheck.mjs <level> [query]` (frame times),
  `tools/profile.mjs`, `tools/phonereport.mjs`, `tools/renderhash.mjs` (`--only`, `--shots`),
  `tools/shotdiff.mjs`, `tools/zoomcheck.mjs`, `tools/scratch/carmock.html` (car drawing mockup),
  `tools/edgecheck.mjs` (does the white edge line move rigidly; `--control` = the noise floor),
  `tools/drawload.mjs` (drawing asked per frame, per layer: what Safari paints after our JS),
  `tools/scratch/_aiprof.mjs` (AI cost: ms a step, steps a frame, inclusive by subsystem, FOCUS=fn),
  `tools/scratch/_memprobe.mjs` (memory at the phone's size, page errors with stacks).
- Browser tools open the game with `gotoGame` (`tools/lib/browser.mjs`): the game starts by a
  dynamic import, so the page's load event comes before `window.__game`; and Edge 155 never runs
  Playwright's default animation-frame poll under the determinism script (use a timed poll).
  Tools not yet moved to it may read the game too early.
- Crash sounds (owner 12-06, passed; the default): option A of each weight - crash-light-A / medium-A / heavy-A by the hit's size (src/crashtable.ts: m/s tiers 1.5-5 / 5-10 / 10+, level within a tier by size, pitch down to 0.85), the tyre barrier sound for a tyre wall or a struck wheel, and a scrape loop (rec6 scrape-v8) only while sliding on something HARD (walls, rails, cars, lampposts: SCRAPE_HARD_KINDS; tyre walls, bales, cones, breakable fences make no scrape). Credits in src/creditsdata.ts.
- Car part sounds (owner 12-06): a part coming off, hitting a wall / car / object above 2 m/s, being driven over, and sliding above 3 m/s (the quiet scrape) sound; the table is src/crashtable.ts PART_KINDS / PART_TIERS / CRASH_PARTS, the budget 8 a second (game/crashsounds.ts).
- Bits falling (owner 12-06): after a BIG crash (size 10 m/s or more, no parts thrown with it) 3-5 grains of a recording of small metal bits are scattered 0.2-1.2 s later (src/crashtable.ts CRASH_BITS, tools/lib/bitsgrains.mjs); three candidates are baked (a Metal Debris Falling, b Coin Drop, c Metal tool falling) and CRASH_BITS.key picks one.
- Snow at the road edge (?snowedge, owner 12-06): the lighter band, 0.8 m, strength 0.6, only on road ground (racetarmac, tarmac, broken, kerb; a bridge or tunnel deck counts as tarmac so it has a band too); snow roads, mud and off-road have none. The existing faint dotted line under full snow is the GROUND's own paint (it is there with no snow at all), seen through the snow's last 2-28 % of transparency.
- Rim and axle sounds (?rimdrag, owner 12-06): your car only; a rim rolling (pitched-up scrape with a tremolo at the wheel rate), a rim locked or sliding (harsher), a stub axle or frame dragging (lower, heavier); all from the approved scrape. Surface by audioroad.ts surfaceSound: hard full, gravel / grass / mud / snow low-passed at 0.45, ice nothing, other grounds dull.
- RENDER-ONLY EFFECTS DRAW FROM fxRandom, NEVER Math.random (12-08): leaves (render/leafpop.ts), water droplets and ripple reach (render/watersplash.ts) and the lamp flicker (world/lamps.ts) drew from Math.random, the sim's stream, so a frame that emitted a droplet moved every later dice roll of the physics (puncture, wear): a seed did not replay the same and the race depended on the phone's frame rate. Counted per file across the 13 simhash runs before the fix: watersplash 252 draws in brands-snatch, 46 naffcar, 154 gen-forest-medium-mixed-1001, 8 highway-ai, 21 highway-traffic; after: 0 everywhere. The simhash of exactly those five runs changed once (the sim's stream is no longer shared); the other eight are unchanged. Left alone on purpose: sim and menu code (game/, world/bushes.ts, marshalbox.ts, menu/), core/churn.ts, ui/report.ts.
- COLOURS (12-15, worker CT; ?colours3, off = as before): the owner: every car should have 3 colours that each show (the Supra 2nd did nothing). tools/colouraudit.mjs (coverage test, in verify since 12-15, ~15 s): every roster car, every switch on, at stock / race-build / all-10 levels, paints the real sprite, then with SECOND and THIRD changed, counts pixels; DEAD < 6 px; FIXED LIVERY = body change under 25% of the sprite. First run: 211 cars, 102 with a dead slot (slot 2 71, slot 3 55), 5 fixed liveries. Supra fixed first: roof panel = SECOND, wing blade + end plates (+ the mirrors hatchCabin already drew) = THIRD. ALL OTHER CARS (worker CZ, 12-15): render/colourparts.ts + render/colourtable.ts, one step before the body shading and the upgrade parts: per car a list of REAL parts for SECOND (black plastics: bumpers, sills, arch flares, lower panel, carbon roof or bonnet, race aero) and THIRD (wing, stripes, roof rails, roof); it only changes the COLOUR SOURCE of the body paint pixels in that part (no pixel added or moved), "ink" parts take the black seats. A new car with no table row, or a part that finds no paint, shows as DEAD in colouraudit (verify fails). Audit after: 0 dead of 211 (5 fixed liveries).
- PROJECTED TIMES + THE REPORT (12-15, worker CX, ?projtime; ENGINE.md "?projtime"): the identical 2:21.35 (7 AI) was never a shared cut-off: raceflow.ts gave every stage car with no run to read its PREDICTED time (_predT, ai/line.ts lineRun at the pace cap, one value for equal cars), and a car home before your green got _predT x 1.12 (game/grid.ts placeStageCar) - 141.68 s on five cars, 126.5 s on four in the scripted Croatian Crumble run (hardest difficulty, 19 AI, 30 s starts); ?resultspen's +-3 % spread was off in that link and only touched the prediction. ?projtime: a running car's time = its time on the course / the share covered (stage: from ITS start; lap race: the whole race), blended with the old estimate between 5 % and 15 % of the course; under 5 %, not started or home before your green: its prediction x its driver's own +-3 % (car._projK). Marked ~ as before, no new banner. REPORT: every ?report=1 post now has "run" (car id + name, difficulty, AI count, event, staggered, track) and each race end posts one kind "results" post (place, car, driver, time, projected, gap, penalty, total); tools/phonereport.mjs prints them. Proof: tools/scratch/cx-projproof.mjs. worldhash and simhash SAME with the switch off.
- DRIFT HUD + GUIDE (12-15, worker DA, ?driftevent; docs/specs/drift.md section 11): the lap panel's box shows RUN n/2, the SCORE so far (PTS, the judges' running total) and your BEST during a drift qualifying (no lap time: drift ignores it); the sheet is QUALIFYING with POINTS big and the split small; an 8-card drift walkthrough (guide.ts RULES.drift, rulesSeen 'drift', replay from the pause menu) explains goal, judging, start/hold, deductions, format. No new banner.
- FAIR STAGE TIMES (12-15, worker DC, ?projtime; ENGINE.md "?projtime"): the owner's Croatia REAL report (projected AI 72-86 s against 85-96 s driven) was the linear "elapsed / share" rule: a stage's early part is quicker than its twisty rest, and the fallback for cars with no run was the prediction x 1.12 / a flat +-3 %. MEASURED (tools/scratch/dc-projerr.mjs: a staggered field run to the END, projections taken every 5 s and compared with each car's real finish): the linear rule was 2.7-4.5 % too quick with a 2.4-5.1 % spread on Croatia and Whaanga at MOBILE / GAME / REAL; the new rule (plan total x elapsed / plan to where the car is, ai/lineplan.ts) is within +-1.5 % (sd 0.9-1.6 %) there; real cars run 1.03-1.07 x their plan (Croatia, Whaanga), not 1.12. THE PENALTY (owner): a projected stage time + PROJ_PENALTY 0.06 x the projection x the part of the stage not covered; with it 98 % of 2718 projections on Croatia + Whaanga are not quicker than the car's real time, on average 4.7 % slower (p95 8 %); in seconds 1-6 s on a 95-100 s stage. Off the tarmac it is wider: Ouninpohja (cars that go off or stick: real 1.04-1.32 x plan) and Dakar 1 (cars placed down the stage at your green run 0.84-0.92 x plan, cars from the line 0.96-0.99, so projections 17-21 % too slow there): reported, not changed. LIVE PLACE (game/stagepos.ts): every car's time at YOUR furthest split, its own where it has been there, else its projected time there (the results rule); once you are through, finish times against projected finishes - the same numbers as the table, so it is the final place at the end. A stage car with no run is projected at its plan x the field's own driven ratio (median of the cars that drove, start value 1.05) x its skill part (+-2 %); cars placed or home before your green use the same ratio instead of 1.12. TIE RULE (owner): an exact tie ranks the player first, AI by a seeded pick (raceflow.ts tieBreak; behind ?projtime). Lap races keep the old estimate without a penalty (no measurement yet: ask).

- UPGRADES NEVER LOCKED (owner 12-16, worker EI, worker/testupg2): the ?buildlist lock is gone, inside the switch's path (garage.ts UPGRADES button, statsections.ts specLocked: the UPGRADE buttons and the tap-to-open stat rows; menu/garage.ts only). No other lock exists (drift deals, race levels, series, mode: none gate the upgrade screens; PAINT/RIMS keep their QUALITY/BODY need, owner 12-01). A build picked from its series starts at its race levels; upgrade it further and the picker still files it as its build (garage.ts atRaceLevels now means race levels OR ABOVE, was exactly equal, which would have shown an upgraded build as a road car). A road car upgraded to the race levels or above on every stat is then its build too. The AI field's builds (aiupgrades) never read the player's levels: no change. Story's "out of spec greys LAUNCH" rule is NOT built (waits for the Story work).
- PASS 12-16 LATE [sim] (worker EM, worker/passtraffic): ?tcbusy and ?tcrules are the default (owner 12-16: passed). Deleted: both FIX switches, both testlist entries, the old paths (exact isClosedLane test, the 6 m roundabout band, the no-offset roundabout lane, the junction-gate fallback, RULES_TOP; BUSY_TOP.moving is now 20-30). Kept: parkedsys, tcfault, tcmissions2, tcexaminer and every other switch. HASHES UNCHANGED: worldhash 42b39d11661ab93b13c3938a88acb516cc0e2ce19a816d3e05a88acc1408f256, simhash 5543fbb6cb7f6508842afec347c29428b12ac80cd5054ee12fe5ea79278789bb (run on the laptop, node, same code: the PC bundle slot 1 was blocked by a stale sftp-server on the PC; the Test Centre is in no sim run and the worldhash reads the level not the graph, so no change is expected). Node run, plain link, Test Centre 100 %, 300 s x 2 seeds (tools/scratch/em-rules.mjs): moving 19-21 (mean 20 and 20.4), no car stuck over 60 s (worst still 58 s and 25 s), 0 player contacts that matter (3 and 2).
- THE VERSION IS THE PICK, NOT THE LEVELS (12-16, worker EK, worker/keepclass, inside ?buildlist; owner: "Upgrading a car shouldn't change its class in the test mode garage"): a road car and its series build share one id and one levels entry; which one the player has is now SAVED (profile.build[carId], true = build, set by the Test garage's picker, menu/buildpick.ts), never derived from the levels. A road car upgraded to the max stays road (road name, road class, not listed in the series); a build upgraded further stays a build. A save with no pick falls back ONCE to the old rule (every stat at race levels or above) and stores the answer. Switching version sets the levels as before (build: race levels, kept if already at or above; road: back to stock); browsing past a car without changing its version touches no levels. The race reads the pick too (LaunchOpts.asBuild, carclass classMates, grid fieldAtBuilds). A test run's end resets the levels to stock and now the picks with them (all road cars again, as before).
- TYRES NEVER CHANGE BY THEMSELVES (12-16, worker EK, inside ?racegrip and ?buildlist; owner: "Tyres should never change unless selected through the tyre shop, but maybe upgrading can allow them to fit"): BEFORE, picking a build in the Test garage fitted its series tyre free (menu/garage.ts seriesTyres, written into profile.tyres) and picking the road car took it off again; NOW the pick touches no tyre. The series tyres stay in the tyre system (cars.ts TYRES, `Tyre.cars` fits them by car id, so the TYRES screen offers them for that car), the player fits them there. Unchanged: the AI builds of a series field still run the series tyre (game/grid.ts fitRaceTyre; the player's tyre is never touched), racegrip's aero. OPEN for the foreman: availability is by car id, not by levels (a road car at stock is offered the series tyre too); gating it by levels is not built.
- FULL-TRAFFIC LOAD (12-16/17, worker EO, ?tcperf PASSED 12-17 ("much better"), now the default: the switch, its testlist entry and every off path are deleted; docs/specs/tctraffic.md section 9, ENGINE.md "TEST CENTRE FULL-TRAFFIC LOAD"): owner: the phone dropped to 40 at 100 %, "lighten the code and keep functionality". The highway's LOD for the roaming cars: a car out of view and over 60 m from you, alone on a road leg, is carried along its route (no tyres, ground or damage reads) and handed back to the physics where the road runs straight or when it must; the far cars look at cars within 45 m only and decide every 4th step; bay plans round standing cars are kept, isClear is worked a solid at a time, one bay plan a frame. MEASURED (node, PC, 600 s, 100 %, 6 runs on, 9 off, player where every car is far): a sim step 1.58 -> 0.95 ms (-40 %), worst step 192 -> 59 ms, 6 of 20 cars carried at once (27-32 % of the far cars' steps); cars stuck over 60 s 19 in 9 off runs, 0 in 6 on; put-backs 23.8 -> 16.2; contacts 161 -> 109; moving 20-22 both. NOT ZERO: 1.6 % of hand-overs end over 2.5 m from the route (forced, in a sharp bend, the same corners the physics cars cut by 2.5 m 69-133 times a run); one car 12-33 m off its route once in a while (cause not found, not reproduced with the dump on). FOUND: the first version (hazard car 25 m, forced 12 m) jammed worse than off (a carried car handed back at 12 m met another at a bend head to head); a slowing of 5 m/s2 instead of 3 left more cars stuck. A single cold bay plan is still 25-128 ms on the laptop (the planner's own search). Off, nothing changes.
