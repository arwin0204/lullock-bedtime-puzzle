[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/arwin0204/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/arwin0204/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle that dims you to sleep

A complete, original, playable web game for the make.fun bounty
**“Lullock: the bedtime puzzle that dims you to sleep”**
(https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

## What it is

One session is one slow rotating puzzle. A pale ring carries eight crescent
sockets; eight glowing motes drift around it, each the colour of one socket.
Turn the ring gently — drag it, or hold ← / → (or A / D) — until a mote meets
its crescent. It settles home with a soft chime, and the night grows one step
darker and one step quieter. A mote only settles while the ring turns slowly,
so slowing down is the whole skill.

There is no score, no timer, no fail state and no fast action. When all eight
motes are home, the session closes on a short breathing cue: four slow
breaths, in for four seconds and out for six, following one soft circle —
then “Sleep well.” Press **R** to begin a new night, **M** to mute the sound.

## How to open it

No install, no network, no build step. Serve `game/` with any static server
and open `index.html` in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

All art, sound and code are original and generated in the browser: the sky,
stars, ring and motes are drawn on a canvas, and the pad and chimes are
synthesised with WebAudio. Nothing is fetched from the network.

## Files

- `game/index.html` — the page; `game/src/` holds one file per job:
  `config.js` (the numbers that set the calm), `random.js` (seeded night),
  `puzzle.js` (ring, motes, dusk), `breath.js` (the breathing cue),
  `audio.js` (pad and chimes), `render.js` (everything seen),
  `input.js` (drag and keys), `shots.js` (screenshot scenes),
  `main.js` (the session loop).
- `screenshots/` — four real renders of the game: the bright opening, two
  stages of the dimming night, and the closing breathing cue.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with the vendored
  `vendor/makefun-game.ts` library.

Run it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
