# Emberfall Reliquary — 36 cards · 14 enemy kinds · 3 bosses · 12 relics · 3 acts / 21 floors · 2 endings

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/RealOverGrow/makefun-emberfall-reliquary/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/RealOverGrow/makefun-emberfall-reliquary/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete, original roguelike deckbuilder that plays offline in a desktop browser.
You are **Wren, Ember Custodian**, climbing a burning reliquary: draft cards after
every fight, read enemy intents, route through a branching map of combat / elite /
rest / shop / event / treasure rooms, collect relics, and slay the boss of each act.
After the third boss — the Emberfall Heart — choose one of **2 endings**: claim the
Ember, or shatter the reliquary. Death ends the run; the seed is shown on screen.

## What's inside (all counts true in the build)

- **36 cards** — Attacks, Skills, Powers; Common / Uncommon / Rare; upgrades at rest sites
- **14 enemy kinds** + **3 bosses** (Mother of Ash, The Unlit King, The Emberfall Heart), each with telegraphed intents
- **12 relics** with real effects (energy, block, draw, poison, gold, shop discount…)
- **3 acts / 21 floors** of branching room maps; elites drop relics
- **6 events**, a shop, rest heal/upgrade, card rewards (choose 1 of 3), gold economy
- Systems: 3 Energy/turn, hand of 5, draw/discard/exhaust piles, Block, Strength,
  Weak, Vulnerable, Poison, combat log, deterministic seed

## Play

Open `game/index.html` in desktop Chrome (or serve the folder with any static
server). It auto-starts straight into combat — no title screen, no network requests.

- **Mouse:** click a card to play it, click a foe to target it, click rooms on the map
- **Keyboard:** `1`–`9` play card · `E` end turn · `M` map · `D` deck · `Tab` switch target · `Esc` close
- Screenshot states: `?shot=combat|boss|map|reward&seed=20261212`

## Hand in / verify

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # Node 22+
```

`main.ts` asserts the gate (3–4 screenshots, each ≤ 256 KiB, `game/index.html`
present), copies `game/` + `screenshots/` to the output dir, and writes
`dossier.json` with the vendored `vendor/makefun-game.ts`.

## Layout

- `game/index.html` + `game/src/{data,engine,render,main}.js` — the game (no libraries)
- `main.ts` — hand-in program · `vendor/makefun-game.ts` — kit library, unchanged
- `screenshots/` — 4 real renders (combat, boss, map, reward) · `shots.json` — their URLs
- MIT licensed (see `LICENSE`).
