# AI on ice and snow (plan, waits for the owner's yes; measured 2026-12-27)

Feel wanted: rivals slow down for snow they can see, and a wintry race is close, not a field of
spun cars.

## Measured (tools/scratch/_iceloss.mjs, _icerun.mjs on worker/n28-ovaldodge; no code changed)
- Patches on a clear road: no more offs, spins or hits a lap than a bare road (oval 0.14 bare,
  0.12 ice, 0.10 mixed; knobhill 0.45 and 0.45). Rivals only lose pace there.
- A snow-covered stage (Col de Turnip 1, snow 0.9, 10 cars, 4 seeds): 54 losses.
  - 20: the speed plan is too fast. `ai/patchPlan.ts` counts all the lost grip only on an unbroken
    covered run of 600 m; small gaps cut 94 % cover into runs of 52 m (median), so half the loss is
    planned and bends are taken at about 1.4 times what the snow gives. With unbroken snow these
    fall from 15 to 0 (the snow depth differs a little too).
  - 18: cars cannot get up the climb at 690-770 m (21-27 %). Not a planning matter: grip, tyres or
    the slope. Not checked: which tyres the field has there.
  - 16: other contact and slow slides.

## Steps, each behind its own switch, before and after numbers first
1. The plan judges a road by HOW MUCH of a stretch is covered, not by unbroken length. Expect fewer
   losses and slower laps: field times and event targets move with it.
2. Give the field the right tyres for a snow event (check first what it has), then look at the climb
   again. Only if cars still cannot get up: ease that slope or keep that stage off the snow days.
3. Real snow is rare: about 6 hours above 0.3 between 09:00 and 15:00 in 200 game days. Decide how
   often winter events should have it.

Also seen, not ice: knobhill loses 30 of 51 cars at 350-400 m round the lap, 17 of 31 on a bare
road. Own look.
