# Moonbloom — a four-season garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/cengkeh1608-oss/best-gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/cengkeh1608-oss/best-gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete gardening game in the browser, built for the make.fun bounty
[Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200).

**24 beds · 6 crops · a 28-day year · bees that double your harvest**

## How to play

- Click a seed, then a bed, to plant. Click a seed's price to buy more.
- Water with the can (W) — soil moisture and fertility carry overnight,
  so water before you sleep. Refill the can at the well.
- Harvest ripe crops (H), sell from the basket, and compost tired soil (C).
- Each season favours its own crops: faster growth and +50% price.
  Radish and carrot love spring, tomato and sunflower summer, pumpkin
  autumn, and the moonmelon only truly ripens in winter.
- Sunflowers draw bees. A bee-blessed crop harvests **GOLDEN ×2** —
  sacrifice one bed to flowers and gild the whole row.
- Finish two season contracts and reach 400 coins by Day 28 to take
  the Master Gardener crown into next year.

Keyboard: 1–6 seeds, W water, H harvest, C compost, Space end day, M mute.

## Run it

Serve `game/` with any static file server and open `index.html`, or
hand the entry in exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory
and writes `dossier.json` with the kit's vendored `buildDossier`.

## Layout

- `game/src/config.js` — crops, seasons, prices, screen layout
- `game/src/garden.js` — planting, watering, the night that grows everything
- `game/src/economy.js` — seed shop, selling, season contracts, year rank
- `game/src/bees.js` — the pollinator swarm and golden blessings
- `game/src/render.js` — beds, crops at four stages, the gardener, particles
- `game/src/hud.js` — seed shop, basket, contracts, the year calendar
- `game/src/input.js`, `audio.js`, `scenes.js`, `state.js`, `rng.js`, `main.js`

MIT licensed. No network, no build step, no assets beyond the code.
