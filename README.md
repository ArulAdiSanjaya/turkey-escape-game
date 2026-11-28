# Gobble Run — The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ArulAdiSanjaya/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ArulAdiSanjaya/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete, original, offline turkey escape game for the [make.fun bounty](https://make.fun/bounty/turkey-run-game-01): Giblet the turkey has to outrun Farmer Bram from the farmyard, through the old barn, past the kitchen oven, and into the woods — before Thanksgiving dinner.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No network, no build step, no assets to download — everything is
drawn in code and every sound is synthesized with WebAudio.

| Control | What it does |
| --- | --- |
| Space / ↑ / W / click | Jump |
| ↓ / S (hold) | Slide under the hanging carving knives |
| P | Pause · M mute · R restart |

## The run

- **Three stages, one escape:** the Farmyard (0–500 m), the Old Barn (500–1,000 m), and the Kitchen (1,000–1,500 m). Reach 1,500 m and Giblet is free in the woods.
- **Farmer Bram chases you** with his carving knife. Every stumble costs a heart and lets him close in — the gap meter at the top right is your life. Three stumbles, or a gap of zero, and you are dinner.
- **Dodge:** jump hay bales, fences, pumpkins and the 425°F oven; slide under hanging carving knives; keep clear of the knives that drop from above (watch the red shadow).
- **Score:** corn +10, golden feather +50, clearing an obstacle +25, and a point for every metre you survive. Speed rises with distance, and so does the trouble.

## Layout

- `game/` — the playable game as static files (`index.html` + ES modules)
  - `src/main.js` — bootstrap
  - `src/game.js` — state machine, physics, HUD, title/pause/end screens, `?shot=` presets
  - `src/world.js` — obstacle and pickup spawning, movement, collisions
  - `src/art.js` — all art drawn in code: turkey, farmer, obstacles, scenery
  - `src/config.js` — constants, stage definitions, seeded RNG
  - `src/input.js` — keyboard + mouse
  - `src/audio.js` — synthesized sound effects (gobble included)
- `screenshots/` — real renders of the game (title, farmyard run, kitchen run, escape)
- `main.ts` — hand-in program (Node 22): copies `game/` + `screenshots/` to the output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

The four screenshots are staged with the game's own `?shot=` presets
(`start`, `play`, `kitchen`, `end`) — real renders of the game's code, not
composites.
