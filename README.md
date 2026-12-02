# Sunpatch Garden — best gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/kazeokhairan-cyber/best-gardening-game-makefun/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/kazeokhairan-cyber/best-gardening-game-makefun/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A cosy gardening game built for the [make.fun](https://make.fun/?ref=zp9afeqs&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) best-gardening-game bounty ($100 in USDC).

**Sunpatch Garden:** till 24 plots across 3 beds, sow 5 original crops (lettuce, carrot, tomato, sunflower, pumpkin), water them with your watering can, and harvest them into the basket to sell. Crops ripen on different schedules, seasons change what grows best (tomatoes love summer, pumpkins love autumn, winter slows everything), rain soaks every bed overnight, and soil moisture carries between days. Earn 500 coins to reach the season goal.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/` is plain static files. Click a bed to use the selected tool, keys 1–4 switch tools, Enter ends the day, M mutes the sound, R restarts the season. All art is drawn in code on canvas and all sounds are synthesized with the Web Audio API.

## Layout

- `game/index.html` — the page, one canvas
- `game/src/config.js` — crops, seasons, tools, tuning, layout
- `game/src/state.js` — the garden rules: planting, watering, growth, seasons, money
- `game/src/render.js` — everything painted: beds, crops at 5 growth stages, gardener, calendar, shop, basket
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized sounds, no audio files
- `game/src/random.js` — seeded random (weather, particles)
- `game/src/main.js` — bootstrap, frame loop, screenshot staging (`?shot=start|play|end&seed=N`)
- `main.ts` — the make.fun hand-in program (copies `game/` + `screenshots/` to `/output`, writes `dossier.json`)

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?ref=zp9afeqs&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
