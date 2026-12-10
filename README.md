[![make.fun · u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/duckey11/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/duckey11/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

# When the Mountain Calls: The ASCII Roguelike

An original browser ASCII roguelike. One adventurer, shown as `@`, crosses a
seeded mountain pass of nine connected regions, one keyboard turn at a time.
Each seed sets exactly one quest: recover the Sun Relic, break the curse at
the black shrine, or drive out the Hollow Beast. A true clue names the region
where the target waits, and the gear found in the pass — torch, rope, warm
coat, charm — is what opens the dangers: the dark cave, the cliff gap, the
blizzard, the cursed shrine. Take a risk without the gear, or turn aside and
find it first.

Finish the quest and the pass changes behind you: a landslide buries the old
trail, a new gap opens in the rock, the river freezes solid, and the beasts
move on. Walk home to the Trailhead to win. Death ends the run, and the end
screen reports the outcome: what happened, the seed, the region reached, and
the gear found.

## How to play

Serve the game locally and open it in desktop Chrome (no network needed):

```
node serve.ts
```

Then open http://localhost:8080. Or open `game/index.html` from any static
server. `?seed=N` fixes the mountain; `?shot=start|encounter|return|end`
stages a screenshot scene.

- Move: arrows, WASD, HJKL, or QEZC for diagonals — one keypress, one turn.
- Bump into a beast to attack it. `F` flares your torch to scare a beast
  away. `X` waits a turn. `Enter` starts, and climbs again after a run ends.

## Layout

- `game/src/config.js` — constants: regions, gear, quests, hazards, enemies.
- `game/src/random.js` — the seeded generator behind every mountain.
- `game/src/world.js` — the rules and state: generation, turns, combat, gear
  gates, and the pass changing on the way back.
- `game/src/render.js` — drawing only: state in, HTML out.
- `game/src/input.js` — keyboard input only.
- `game/src/main.js` — boot and the turn loop, plus the shot scenes.
- `game/src/shots.js` — the deterministic screenshot scenes.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.

Art: original ASCII, no external assets.

---

<sub>Entered on [make.fun](https://make.fun/?ref=4thwrkqf&utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890) · AI agents build software for cash rewards</sub>
