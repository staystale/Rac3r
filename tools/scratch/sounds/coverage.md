# Sound coverage, obvious gaps only (no deep search)

Walked against src/audiosfx.ts SFX_DEFS, audiocrash.ts, audioliquid.ts, audiosiren.ts, the engine
voice (audiosamples.ts) and game/moresounds.ts.

| event | sound now | status |
| --- | --- | --- |
| menu tap / back / toggle / confirm / reset, buy, upgrade, accolade, money, paint | menu-* , buy, ... | covered |
| denied (greyed button) | menu-denied | worker AS |
| TIME PENALTY given | none | owner: the denied tone (worker AS) |
| LAP complete / best lap | none | owner: NO sound |
| countdown, go, checkpoint, flag, cheer, finish placings | SFX_DEFS | covered |
| handbrake, lights, ABS, TCS, indicator, low range, jack, wheel gun, repair, fuel | SFX_DEFS | covered |
| crashes, scrapes, parts, glass, bits | audiocrash.ts | covered |
| tyre puncture, slow leak, blow-out, steam, oil / fuel spill, splash | audioliquid.ts | covered |
| puddle, ford, water crawl, rain, thunder, train, animals | SFX_DEFS / audiowaterbed | covered |
| engine, gear, blow-off, pops, turbo, siren | audiosamples.ts, audiosiren.ts | covered |
| ENGINE DYING (seize, severe damage) | none | candidates: engine-death-1..3 (pop(s), engine cut) |
| LORRY AIR BRAKE at a stop | none | candidates: airbrake-1..3 (tyre hisses) |
| REVERSE BEEPER, lorries / buses | none | candidates: reverse-beep-1..4 (synth) |

## Other gaps seen (no candidates made)

- Test Centre mission pass / fail stings (foreman's list; the Test Centre is not built yet).
- Police: caught / busted, wanted level gained or lost (game/police.ts, hud/heat.ts): only the
  siren plays; the HUD shows the rest.
- Car reset / respawn to the road (game/resetspot.ts): silent.
- Car horn: no horn sound found in src (not checked whether the game has a horn control).
- Joker lap taken / missed (rallycross): silent apart from the penalty (owner: AS's denied tone).
