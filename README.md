# The Lantern Keeper's Night Market

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/iiifebri/lantern-keeper-night-market/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/iiifebri/lantern-keeper-night-market/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference game on lantern-lit barges. You are the lantern
keeper checking each barge before the festival bell: two near-identical
views of the same stall sit side by side, and something on the right-hand
barge has changed. Find every difference before the timer runs out.

## How to play

- Click a difference on either picture. A gold ring marks it on both
  panels, the remaining counter ticks down, and your streak grows.
- Consecutive finds raise the score multiplier up to x4. A wrong click
  costs 5 seconds and resets the streak.
- The hint button pulses one unfound difference in cyan. You get 3 hints
  per barge; each costs 50 points and resets the streak.
- Finish a barge for a time bonus and up to 3 stars. Clear all six
  barges to light the festival.

## Controls

- Mouse or touch: mark a difference, press buttons, pick a barge.
- H: hint. P: pause. R: restart the barge. M: sound on or off.
- Arrow keys: show and move a crosshair. Tab: switch panel.
  Enter or Space: mark at the crosshair.
- Number keys 1-6: start an unlocked barge from the menu.

## Levels

1. Lantern Stall: 5 differences, 150 seconds.
2. Spice Barge: 6 differences, 150 seconds.
3. Tea House Deck: 7 differences, 140 seconds.
4. Charm and Kite Pier: 8 differences, 140 seconds.
5. Mask and Drum Barge: 8 differences, 130 seconds.
6. Grand Festival Pier: 9 differences, 130 seconds.

Differences start at object level (a lantern changes color, a charm goes
missing) and end at detail level (a flag breaks the rainbow order, a sign
loses a letter). Everything is drawn with canvas shapes and synthesized
tones, so the game runs fully offline with no downloads.

## Run locally

With Node 22, from this folder:

    node serve.ts

Then open the local address it prints in a desktop browser. The game
itself is the static site under `game/`; `main.ts` packages `game/` and
`screenshots/` into an output folder with a dossier for hand-in.
