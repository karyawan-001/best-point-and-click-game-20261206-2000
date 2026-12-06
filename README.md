# The Last Lighthouse

[![Best point and click game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/karyawan-001/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/karyawan-001/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete point-and-click adventure in one room, painted entirely in code.
Mara, 58, keeps the lighthouse at Kestrel Point. Tonight the lamp is dark,
the fog is thick, and the supply ship MV Halcyon is due before midnight.
Find oil, read the first keeper's logbook, open his brass chest, and light
the lamp — before the ship meets the rocks.

## How to play

- **Click a hotspot** — Mara walks over and uses it. Hovering previews the
  action; press **H** to highlight every hotspot at once.
- **Pick up the oil can** on the desk, then **read Elias's logbook** — the
  chest's lock remembers his name.
- **Open the chest** to find the brass winding key and Elias's second note.
- **Click an inventory item, then click the lens** to use it there. Oil
  first, then the key. Wrong combinations answer back — sometimes with a
  hint, sometimes with a joke.
- **Talk to Pip**, the one-eyed gull on the windowsill, and **answer the
  Halcyon** on the ship radio. Both remember what you have done: the
  captain's words change once the light is lit.
- **M** toggles sound, **R** restarts, **Esc** puts an item down.

The game runs offline from static files — no network, no build step:

```sh
node serve.ts
# open http://localhost:8080
```

## What's inside

- `game/index.html` — the page; `game/src/` holds one job per file:
  `config.js` (palette, hotspots, dialogue), `random.js` (seeded scatter),
  `world.js` (flags and the puzzle chain), `render.js` (the painted room),
  `input.js` (walk-to, hover, inventory), `audio.js` (synth foghorn and
  gull), `shots.js` (the four staged screenshots), `main.js` (boot + loop).
- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of this game's own code: the cover
  (both items in hand, Mara at the lens), the radio dialogue, the key
  turning in the lens, and the ending beam.

## Design notes

The puzzle is a short chain, never a maze: oil, then the name, then the
key, then the light. Every step is clued in the world before it is needed
— the logbook names Elias before the chest asks for a name, and the lens
says plainly what it lacks. There is no dead end, no timer, and no silent
click: every hotspot answers in Mara's voice, and the gull and the radio
remember whether the lamp is lit yet.

The art is one cold blue room with a single warm accent — the amber lens —
and a red scarf on Mara, so the eye always knows where the puzzle is. The
beam, the fog, the gull's head-bob and the dust in the light are all drawn
from seeded numbers, so the same moment always paints the same frame.

## License

MIT — see [LICENSE](LICENSE).
