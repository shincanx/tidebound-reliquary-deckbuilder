# Tidebound Reliquary

![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/shincanx/tidebound-reliquary-deckbuilder/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/shincanx/tidebound-reliquary-deckbuilder/reward.svg)

A complete, original roguelike deckbuilder built for the
[make.fun "Make the best roguelike deckbuilder game" bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
You are a relic diver descending into a drowned temple: build a deck of
currents, coral and vortices, choose your route through a branching map of
rooms, and face **The Ninth Keeper** on floor 9.

![Combat: enemies with telegraphed intents, a five-card hand, Energy, Tide meter, draw/discard piles](screenshots/1-combat.jpg)
![The branching temple map: battle, elite, rest, shop and event rooms converging on the boss](screenshots/2-map.jpg)

## The Tide — the core mechanic

Every card you play raises the **Tide by 1**; it ebbs by 2 at the end of your
turn. Many cards react to high water:

- **Riptide** — Deal 6. If Tide ≥ 3, deal 12 and draw 1 instead.
- **Maelstrom** — Deal 9 to ALL. If Tide ≥ 4, deal 15 to ALL instead.
- **Floodgate** — Gain Block equal to 3 × Tide.
- **Leviathan Call** — Deal 24. If Tide ≥ 5, deal 40 and heal 6 instead.
- **Ninth Wave** — Deal damage equal to 4 × Tide to ALL enemies.

Sequencing is the skill: play cheap cards first to raise the Tide, then strike
while the water is high. Cards that are live glow with a **TIDE READY** flag.

## How to play

- **Map:** pick a glowing room — Battle, Elite (guards a relic), Rest
  (heal or upgrade a card), Shop (cards, relics, card removal), Event
  (choices with consequences) — three currents braid upward to the boss.
- **Combat:** 3 Energy per turn, draw 5. Click a card (or press `1`–`5`) to
  play it on the targeted enemy; click an enemy to change target; `E` ends
  your turn. Enemy **intents** above their heads show exactly what they will
  do next — attack numbers, Block, buffs, hexes, and the boss's charged
  Ninth Wave — and the banner totals incoming damage against your Block.
- **Deckbuilding:** after each victory choose 1 of 3 cards (or skip to stay
  lean), buy from the Barnacle Bazaar, upgrade at rest sites, collect relics
  from elites. 18 cards with upgrades, 8 enemy types, 6 relics, 3 events.
- **Run seed:** every run is deterministic from its seed — type one on the
  title screen, or roll a random seed, and replay a dive exactly.
- **Sound:** procedural WebAudio effects with a mute toggle. No audio files,
  no images, no libraries, no network requests: all art is inline SVG/CSS.

## Run it

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Then open the page in desktop Chrome. Or serve `game/` with any static file
server. Deterministic screenshot states: `?shot=combat`, `?shot=map`,
`?shot=reward`, `?shot=boss` (see `shots.json`).

Hand-in (what the grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` via `buildDossier` from `vendor/makefun-game.ts`.

## Source layout

| File | Role |
| --- | --- |
| `main.ts` | Hand-in: copies `game/` + `screenshots/`, writes `dossier.json` |
| `serve.ts` | Local static server for `game/` |
| `vendor/makefun-game.ts` | Vendored make.fun dossier library (unmodified kit copy) |
| `game/index.html` | Page shell |
| `game/style.css` | Deep-sea temple theme, cards, combat, map |
| `game/src/data.js` | Card / enemy / relic / event catalogues |
| `game/src/combat.js` | Combat engine: intents, Tide, Block, statuses, powers |
| `game/src/map.js` | Branching 3-lane, 9-floor room map |
| `game/src/render.js` | Every screen as HTML built from state |
| `game/src/art.js` | Procedural SVG creatures, icons and backdrop |
| `game/src/audio.js` | WebAudio synth sound effects |
| `game/src/rng.js` | Seeded deterministic RNG |
| `game/src/main.js` | Run controller, input, screen routing, screenshot staging |
| `screenshots/` | 4 real renders: combat, map, card reward, boss |

## License

MIT — see [LICENSE](LICENSE).
