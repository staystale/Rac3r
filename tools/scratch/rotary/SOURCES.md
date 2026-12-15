# Rotary engine candidates: sources

No recordings are used. Six clips, all MADE (rotary.mjs, from the game's own engine-voice recipe in tools/lib/enginebake.mjs).
No wavs in git. Rebuild: `node tools/scratch/rotary/rotary.mjs <dir>`, then `rotarypage.mjs`; check numbers with `check.mjs`.

Searched for a free (CC0 / public domain) rotary recording and found none:

| where | what | licence | used |
|---|---|---|---|
| Wikimedia Commons, "Mazda RX-7 - engine and exhaust sound (YouTube 4z0y1H2REvE).opus" (Taz Ringer, 4:58) | RX-7 start, revs | CC BY 3.0 | no (not CC0/PD) |
| Wikimedia Commons, "Mazda RX-8 - engine and exhaust sound (YouTube u-Lc2Nt3OR8).opus" (cz125cz125, 25 s) | RX-8 revs | CC BY 3.0 | no (not CC0/PD) |
| Freesound, "rotary engine.wav" by Fuser10 (sound 100791, 17 s) | rotary | Sampling+ 1.0 | no (not CC0/PD) |
| Freesound CC0 filter, searches "rotary engine", "wankel", "rx7/rx8/787b" | nothing rotary | | |
| Internet Archive, Commons, OpenGameArt, BigSoundBank searches | nothing rotary under CC0 / PD | | |
| 787B: only fan uploads and game mods (MREC NZ mp3s, Zedge, GTPlanet, overtake.gg), no licence | | | no |

Nothing was downloaded (only licence pages read).

Rotary physics used: a rotor's three chambers each fire once per rotor turn and the rotor turns once per three shaft turns,
so each rotor fires ONCE per output-shaft turn (not three times). Two rotors = 2 firings per shaft turn (the pulse rate of a
four-cylinder at the same rpm), four rotors = 4 per turn (an eight's rate; 9000 rpm = 600 Hz). The idle is uneven (weak burns,
near-misses, timing wander, an exhaust bark at each firing) and smooths out by about 3000-5500 rpm.
