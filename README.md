# EMBERROOT — Plant the Fire, Harvest the Blast

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/faris-ecohomes/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/faris-ecohomes/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder about **planting living fire inside your enemies**.

Your cards don't just hit — they seed **Ember** 🔥 on a foe. Ember **grows +1
every turn**. At **6 stacks it detonates** for 3 damage per stack, and the
sparks **seed +2 Ember on every survivor** — who may chain-detonate in turn.
Plant, grow, detonate, spread: one visible chain drives every decision.
Harvest early for tempo, or let it ripen while the foe's telegraphed intent
⚔ counts down on you?

## The run

- **8 floors** of branching rooms: ⚔ battles, ☠ elites guarding relics,
  ♨ rest groves (heal or upgrade a card), and the ♛ **Emberroot** boss.
- Draft 1 of 3 cards after every fight; 18 cards from Ember Jab to Chain Bloom.
- HP and deck persist between rooms. Death ends the run.
- Keyboard + mouse: click a card then a foe, `1–9` select, `Space` end turn,
  `Esc` cancel. Synthesized sound, no downloads, no network.

## Play / build

Static files, no build step — serve `game/` with any static server and open
`index.html` in desktop Chrome. Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` + `screenshots/` and writes `dossier.json`.

Built for the [make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
MIT licensed.
