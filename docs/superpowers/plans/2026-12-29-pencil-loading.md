# Pencil loading, arrival words and small map: implementation plan

**Goal:** build the approved design into the game without changing any 3D world.

**Spec:** `docs/superpowers/specs/2026-12-29-pencil-loading-design.md`. PK approved it on 2026-12-29 and asked to start; the work is done in one session by one builder.

**Copy to go back to:** `../_backup/2026-12-29-before-sketch-loading/`.

## Global constraints
- No change to buildings, trees, water, light or walking.
- Interface text in English with a Thai line under names. PK's texts for the six heavens stay word for word.
- Everything ends up in the single file `celestial-palace.html`, which must work by double-clicking it.
- `#bar.className === 'done'` stays the sign that a world is ready, because tests and tools wait for it.

## Files
| File | Job |
| --- | --- |
| `tools/pictures.mjs`, `tools/strokes.py` | Take the opening picture and the view from above of every world from the built game, and turn the picture into pencil lines |
| `src/sketch/<world>.webp`, `.bin`, `src/maps/<world>.webp` | What those tools produce. Worlds: 1 to 6, `south`, `west` |
| `src/maps/index.js` | Centre, half size and range of each map; used by the tool and the game |
| `src/game/sketch.worker.js` | The drawing itself, in its own thread |
| `src/game/sketch.js` | `start(world)`, `progress(share, text)`, `finish()`, `reveal()` |
| `src/game/arrival.js` | `show(world)`, `update(dt, running)`, `stop()` |
| `src/game/minimap.js` | `load(world, places)`, `update(x, z, yaw, found)`, `toggle(big)` |
| `src/main.js`, `src/game/heavens.js`, `index.html`, `src/style.css` | Wiring, front page, hidden controls |

## Tasks
1. Pictures: the opening camera starts at the same point every time (own clock, field of view set at once). Check: eight pictures without words, eight maps.
2. Drawing: works at every loading moment. Check: the thread keeps drawing while the world is built (largest gap measured), and picture and 3D view line up at 1440x900, 1920x940 and 390x844.
3. Front page: as in the mockup, without the long description. Check: 1440x900, 1100x700, 390x844, all six names.
4. Arrival words and hidden controls. Check: shown on every kind of landing, paused by menu and place card, gone after their time, H and the button work.
5. Small map. Check: position and direction in all eight worlds, N and click, phone.
6. Whole: walk tests of all worlds, loading time against the copy, frame rate with and without the words, no page errors.

## Review focus
- Pressing Enter, Esc or another heaven in the middle of a drawing: nothing breaks, no second load starts.
- Window resized while drawing: the drawing goes on at the new size.
- A browser that cannot draw in a separate thread: it draws on the page, in steps.
- Menu opened or place inspected while the words show: they wait, and never cover the card.
- Leaving the world while the words or the large map show: both are gone in the next world.
