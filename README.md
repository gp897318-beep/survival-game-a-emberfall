# 🔥 Emberfall Isle — Castaway Survival

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22.18-green.svg)
![No dependencies](https://img.shields.io/badge/dependencies-none-blue.svg)

A complete 2D survival game for the make.fun **"Make the best survival game"** bounty
(`best-survival-game-20261130-2200`).

**Mara the castaway** washed up on **Emberfall Isle**. Gather wood, stone, fibre, berries
and fish by day; craft a stone axe, a wooden spear, a campfire and a palm shelter;
then build a **raft** — while **Ashfang's wolf pack** hunts by scent after dark and
**Bramble the Boar** charges anything that gets too close. The campfire's light radius
is the only safe zone at night. Finish the raft and sail off the isle to win.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

- **WASD / arrows** — move, **Shift** — sprint (drains stamina)
- **E** — gather / chop palm / mine stone / pick berries / fish at the shore
- **C** — crafting panel (axe, spear, campfire, shelter, torch, raft)
- **Space** — poke wolves with the spear
- **1 / 2** — eat berries / fish, **R** — sail the finished raft, **P** — pause

## The game

- Day/night cycle (golden-hour day, deep-blue night) that changes what is safe
- Health, hunger, thirst and stamina meters; inventory hotbar (wood, stone, fibre, berries, fish, torch)
- Wolf pack AI with readable states: **PROWLING / SCENTED YOU / CIRCLING / LUNGING**,
  named alpha **Ashfang**, plus a charging boar
- Gather → craft → build loop: campfire light repels wolves, shelter heals, raft wins
- Title / pause / game-over / win screens, score + grade, synthesised WebAudio sounds
- Deterministic staged screenshots via `?shot=cover|night|craft|win&seed=1`

## Layout

```
game/
  index.html          page + canvas
  style.css           page styling
  src/
    config.js         tuning, recipes, objectives, names
    world.js          island generation, day/night clock, gathering
    player.js         Mara: movement, meters, gathering, eating, score
    enemies.js        wolf pack + boar AI states
    crafting.js       recipes, costs, campfire/shelter/raft building
    render.js         island, characters, HUD, panels, win/lose screens
    input.js          keyboard state
    audio.js          synthesised WebAudio sounds
    shots.js          deterministic ?shot= staging for screenshots
    main.js           boot + game loop + input wiring
main.ts               hand-in program (copies game/ + screenshots/, writes dossier.json)
screenshots/         1-cover.jpg 2-night.jpg 3-craft.jpg 4-win.jpg
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
