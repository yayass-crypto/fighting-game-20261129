# Ashfall Duel — a two-player fighting game

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/yayass-crypto/fighting-game-20261129/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/yayass-crypto/fighting-game-20261129/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

**Ashfall Duel** is an original two-player fighting game for the
[make.fun bounty "Make the best two-player fighting game"](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).
Two fighters — **Kira, the Ember Dancer**, and **Bram, the Stone Brawler** —
meet on a volcanic ash plain at dusk. Best of three rounds, 60-second timer,
jab / heavy / round kick / rising cut / special, block, jump and dash, hit
sparks, screen shake, KO and a winner screen with rematch. Play against a
friend on one keyboard, or flip P2 to the CPU.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No network request, no assets — all art is drawn in
code and all sound is synthesised WebAudio.

| | P1 — Kira | P2 — Bram |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Jab | F | J |
| Heavy | G | K |
| Round kick | H | L |
| Rising cut | Q | I |
| Special (full meter) | T | ; |
| Dash | E | U |

Enter starts the match, C toggles P2 between human and CPU on the title
screen, M mutes, R rematches. Click the on-screen buttons with the mouse.

## Layout

- `main.ts` — the program that hands the game in (Node 22, stdlib only)
- `game/` — the playable game as static files (`index.html` + `src/`)
- `game/src/config.js` — tuning, palette, fighters and moves
- `game/src/fighters.js` — one fighter's combat state machine
- `game/src/world.js` — rounds, timer, strikes, KO and winner
- `game/src/ai.js` — the CPU opponent for P2
- `game/src/art.js` — all drawing: arena, fighters, effects
- `game/src/hud.js` — health bars, timer, banners, title and winner screens
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesised WebAudio sounds
- `game/src/shots.js` — deterministic `?shot=` staging for the screenshots
- `game/src/game.js` — the frame loop
- `screenshots/` — four real renders of the game's own code
- `vendor/makefun-game.ts` — the make.fun library, copied from the kit unchanged

## Screenshots

1. `1-title.jpg` — title screen, both fighters
2. `2-fight.jpg` — mid-fight, Kira's round kick landing on Bram
3. `3-special.jpg` — Bram's QUAKE SLAM special against Kira's block
4. `4-winner.jpg` — K.O., Kira takes round 1

## License

MIT — see [LICENSE](LICENSE).

## Development

Playtest headless in Chromium with the `?shot=` staging hooks
(`title`, `fight`, `special`, `winner`) — see `shots.json`. Build the
hand-in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`, which
copies `game/` + `screenshots/` and writes `dossier.json`.
