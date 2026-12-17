# lentera-pasar-malam

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/AndhyzVancukers/lentera-pasar-malam/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/AndhyzVancukers/lentera-pasar-malam/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Lentera Pasar Malam is a spot-the-difference game in four hand-painted
canvas scenes — a night market under the big wheel, a dawn pier, a lantern
garden and dusk rooftops. Each pair of pictures disagrees in eight quiet
places: a lantern gone, a cat slipped away, a balloon turned green. Click
either panel where they differ, or hunt with the keyboard ring. Hints glow,
wrong taps cost five seconds of par, streaks raise the score, and every
scene ends with a star rating.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Static files only, no build step and no network request: `game/index.html`
plus three ES modules (`src/main.js`, `src/scenes.js`, `src/audio.js`).
`main.ts` hands the game in by copying `game/` and `screenshots/` to the
output directory and writing `dossier.json` with the vendored kit library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
