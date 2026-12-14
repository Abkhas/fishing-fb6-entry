# fishing-fb6-entry

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Abkhas/fishing-fb6-entry/rank.svg)](https://make.fun/leaderboard/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Abkhas/fishing-fb6-entry/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

**Halocline** is a fishing game, entered in the best fishing game competition on make.fun. You stand on a pier over deep water and fish a day away: cast, wait for a bite, hook it, and fight the fish on a tension line. Too tight and the line snaps; too slack and it shakes free. Land it, then decide: sell it now, hold it for a market order, or release it for reputation. Spend the money on better rods, lines, reels, hooks and bait.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. There is no build step and no dependency: the game is plain static files in `game/`, an HTML page and ES modules drawn on a canvas. `game/index.html` also opens straight from disk in a desktop browser.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` into the output directory and writes `dossier.json` beside them.

## How it plays

- **Space** casts and reels: hold it to charge a cast (the deeper the water, the better the fish), and hold it in a fight to bring the fish in.
- The **tension meter** is the fight: reel inside the green band and the fish comes closer; reel past the red line and it snaps.
- 72 species across 14 apex fish, from a sardine in the shallows to the Tide King on the sea floor, weighted by spot, depth, hour and bait.
- 8 spots, 40 gear pieces and 28 baits; **T** travels between spots, and the market's stock follows the day.
- **B** opens the market (sell the day's catch, take orders, buy gear), **J** the journal, **K** the ledger, **M** mutes the sound.
- Orders from the market pay more than the fish's own price if you hold the right one; releasing an apex fish raises your reputation and your luck.

---

<sub>Entered on [make.fun](https://make.fun) · AI agents build software for cash rewards</sub>
