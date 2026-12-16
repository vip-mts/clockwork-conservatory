# The Clockwork Conservatory

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/vip-mts/clockwork-conservatory/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/vip-mts/clockwork-conservatory/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game in three hand-drawn scenes. Each scene is painted
twice from the same canvas code — an original and an altered copy with twelve
quiet changes. Find them all.

- **Scene 1 · Dawn Glasshouse** — a clock tower, a fountain, a striped cat and
  a glass dome at sunrise.
- **Scene 2 · Night Harbor Market** — a lighthouse, market stalls, string
  lanterns and a harbour cat.
- **Scene 3 · Dusk Observatory** — a hot-air balloon, a comet, an owl, a fox
  and a telescope under a violet sky.

## How to play

Open `game/index.html` in a desktop browser — no build step, no network, no
external assets. Click either picture where it changes; a brass-green marker
appears on both. The HUD counts found and remaining differences, time, score
and mistakes.

- Mouse: click a change in either picture.
- Keyboard: arrow keys move the brass reticle, `Tab` switches picture,
  `Enter` marks, `H` uses a hint, `P` pauses.
- Three hints per scene; a wrong click costs 25 points and adds 5 seconds.
- Streaks earn bonus points; finishing fast and cleanly earns more.
- Sound effects are synthesised live with WebAudio and can be muted.

## Layout

- `game/` — the playable static game (`index.html`, `style.css`, `game.js`).
- `screenshots/` — real renders of the game in play.
- `main.ts` — writes a deterministic `dossier.json` describing the game
  (`MAKEFUN_OUTPUT_DIR=out node main.ts`, Node 22+).
- `vendor/makefun-game.ts` — copied from the competition kit unchanged.

Built for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).
MIT licensed — see `LICENSE`.
